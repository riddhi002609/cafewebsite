import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import cors from 'cors';
import { db } from './src/db/index.js';
import { users, bookings, orders, orderItems, eventRequests } from './src/db/schema.js';
import { eq, and, desc, or } from 'drizzle-orm';
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // --- API Routes ---

  // Auth / Signin
  app.post('/api/signin', async (req, res) => {
    const { email, name } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    try {
      let userRes = await db.select().from(users).where(eq(users.email, email)).limit(1);
      let user = userRes[0];

      if (!user) {
        let insertRes = await db.insert(users).values({ email, name: name || email.split('@')[0] }).returning();
        user = insertRes[0];
      }
      
      res.json({ message: 'Signed in successfully', user });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Database error' });
    }
  });

  // Create Booking
  app.post('/api/bookings', async (req, res) => {
    const { email, date, time, guests, special_requests } = req.body;
    
    try {
      // Check for clashes
      const existingEvents = await db.select().from(eventRequests).where(eq(eventRequests.eventDate, date)).limit(1);
      if (existingEvents.length > 0) {
        return res.status(409).json({ error: 'An event is scheduled for this date. We cannot accept table reservations.' });
      }

      const existingBookings = await db.select().from(bookings).where(and(eq(bookings.date, date), eq(bookings.time, time))).limit(1);
      if (existingBookings.length > 0) {
        return res.status(409).json({ error: 'This time slot is already booked. Please choose another time.' });
      }

      // Find user
      let userRes = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
      let userId: number | null = userRes[0]?.id || null;

      // Create anonymous user if booking without signin, or require signin
      if (!userId && email) {
        let insertRes = await db.insert(users).values({ email, name: email.split('@')[0] }).returning({ id: users.id });
        userId = insertRes[0].id;
      }

      const result = await db.insert(bookings).values({
        userId,
        date,
        time,
        guests: parseInt(guests),
        specialRequests: special_requests
      }).returning({ id: bookings.id });
      
      res.json({ message: 'Booking confirmed', bookingId: result[0].id });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to create booking' });
    }
  });

  // Create Order
  app.post('/api/orders', async (req, res) => {
    const { email, totalAmount, items, address, notes, paymentMethod, cardNumber } = req.body;
    
    // Simulate payment processing
    if (paymentMethod === 'credit_card') {
      if (!cardNumber || cardNumber.length < 15) {
        return res.status(400).json({ error: 'Invalid credit card. Payment failed.' });
      }
    }
    
    try {
      let userId: number | null = null;
      if (email) {
        let userRes = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
        if (userRes.length > 0) {
          userId = userRes[0].id;
        } else {
          let insertRes = await db.insert(users).values({ email, name: email.split('@')[0] }).returning({ id: users.id });
          userId = insertRes[0].id;
        }
      }

      const status = paymentMethod === 'cash' ? 'pending_payment' : 'paid';

      const orderResult = await db.insert(orders).values({
        userId,
        totalAmount,
        address,
        notes,
        status,
        paymentMethod
      }).returning({ id: orders.id });
      
      const orderId = orderResult[0].id;

      for (const item of items) {
        await db.insert(orderItems).values({
          orderId,
          itemId: item.menuItem.id,
          itemName: item.menuItem.name,
          quantity: item.quantity,
          price: item.menuItem.price,
          size: item.selectedSize,
          milkType: item.milkType
        });
      }

      res.json({ message: 'Order created', orderId });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to place order' });
    }
  });

  // Update Order Status (Owner only)
  app.post('/api/orders/:id/status', async (req, res) => {
    const { email, status } = req.body;
    const orderId = parseInt(req.params.id);

    if (!email) return res.status(400).json({ error: 'Email required' });
    if (!status) return res.status(400).json({ error: 'Status is required' });

    try {
      const isOwner = email === 'riddhimaheshwari26@gmail.com';
      if (!isOwner) {
        return res.status(403).json({ error: 'Not authorized. Only the owner can update offline payment status.' });
      }

      await db.update(orders).set({ status }).where(eq(orders.id, orderId));
      res.json({ message: 'Order status updated successfully', status });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to update order status' });
    }
  });

  // Get User History
  app.get('/api/history', async (req, res) => {
    const email = req.query.email as string;
    if (!email) return res.status(400).json({ error: 'Email required' });

    try {
      const isOwner = email === 'riddhimaheshwari26@gmail.com';

      if (isOwner) {
        // Owner fetches all system records
        const allBookingsRows = await db.select().from(bookings).orderBy(desc(bookings.createdAt));
        const allBookings = await Promise.all(allBookingsRows.map(async (b) => {
          let customerEmail = "Anonymous";
          if (b.userId) {
            const uRes = await db.select({ email: users.email }).from(users).where(eq(users.id, b.userId)).limit(1);
            if (uRes.length > 0) customerEmail = uRes[0].email;
          }
          return { ...b, customerEmail };
        }));

        const ordersRows = await db.select().from(orders).orderBy(desc(orders.createdAt));
        const allOrders = await Promise.all(ordersRows.map(async (order) => {
          const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
          let customerEmail = "Anonymous";
          if (order.userId) {
            const uRes = await db.select({ email: users.email }).from(users).where(eq(users.id, order.userId)).limit(1);
            if (uRes.length > 0) customerEmail = uRes[0].email;
          }
          return {
            ...order,
            customerEmail,
            created_at: order.createdAt,
            total_amount: order.totalAmount,
            items: items.map(i => ({
              ...i,
              item_name: i.itemName,
              milk_type: i.milkType
            }))
          };
        }));

        const event_requests = await db.select().from(eventRequests).orderBy(desc(eventRequests.createdAt));

        return res.json({ bookings: allBookings, orders: allOrders, event_requests });
      }

      // Normal User: Find corresponding user database entry
      const userRes = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
      if (userRes.length === 0) return res.json({ bookings: [], orders: [], event_requests: [] });
      const userId = userRes[0].id;

      const userBookings = await db.select().from(bookings).where(eq(bookings.userId, userId)).orderBy(desc(bookings.createdAt));
      
      const ordersRows = await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
      
      const userOrders = await Promise.all(ordersRows.map(async (order) => {
        const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
        return {
          ...order,
          customerEmail: email,
          created_at: order.createdAt,
          total_amount: order.totalAmount,
          items: items.map(i => ({
            ...i,
            item_name: i.itemName,
            milk_type: i.milkType
          }))
        };
      }));
      
      const event_requests = await db.select().from(eventRequests).where(eq(eventRequests.userId, userId)).orderBy(desc(eventRequests.createdAt));

      res.json({ bookings: userBookings, orders: userOrders, event_requests });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to fetch history' });
    }
  });

  // Get All Events
  app.get('/api/events', async (req, res) => {
    const email = req.query.email as string;
    try {
      if (email === 'riddhimaheshwari26@gmail.com') {
        const events = await db.select().from(eventRequests).orderBy(desc(eventRequests.createdAt));
        return res.json(events);
      } else if (email) {
        // Normal signed-in user sees all public events, plus their own submitted event requests to check their status
        const userRes = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
        if (userRes.length > 0) {
          const userId = userRes[0].id;
          const events = await db.select().from(eventRequests).where(
            or(
              eq(eventRequests.isPublic, true),
              eq(eventRequests.userId, userId)
            )
          ).orderBy(desc(eventRequests.createdAt));
          return res.json(events);
        }
      }
      
      const events = await db.select().from(eventRequests).where(eq(eventRequests.isPublic, true)).orderBy(desc(eventRequests.createdAt));
      res.json(events);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to fetch events' });
    }
  });

  // Toggle Event Public Status
  app.post('/api/events/:id/toggle-public', async (req, res) => {
    const { email } = req.body;
    const eventId = parseInt(req.params.id);

    if (!email) return res.status(400).json({ error: 'Email required' });

    try {
      const isOwner = email === 'riddhimaheshwari26@gmail.com';
      if (isOwner) {
        const eventRes = await db.select().from(eventRequests).where(eq(eventRequests.id, eventId)).limit(1);
        if (eventRes.length === 0) return res.status(404).json({ error: 'Event not found' });
        const currentStatus = eventRes[0].isPublic;
        await db.update(eventRequests).set({ isPublic: !currentStatus }).where(eq(eventRequests.id, eventId));
        return res.json({ message: 'Event status updated', isPublic: !currentStatus });
      }

      const userRes = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
      if (userRes.length === 0) return res.status(404).json({ error: 'User not found' });
      const userId = userRes[0].id;

      const eventRes = await db.select().from(eventRequests).where(and(eq(eventRequests.id, eventId), eq(eventRequests.userId, userId))).limit(1);
      if (eventRes.length === 0) return res.status(403).json({ error: 'Not authorized or event not found' });

      const currentStatus = eventRes[0].isPublic;
      await db.update(eventRequests).set({ isPublic: !currentStatus }).where(eq(eventRequests.id, eventId));

      res.json({ message: 'Event status updated', isPublic: !currentStatus });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to update event' });
    }
  });

  // Update Event Status (Owner only)
  app.post('/api/events/:id/status', async (req, res) => {
    const { email, status } = req.body;
    const eventId = parseInt(req.params.id);

    if (!email) return res.status(400).json({ error: 'Email required' });
    if (!status) return res.status(400).json({ error: 'Status is required' });

    try {
      const isOwner = email === 'riddhimaheshwari26@gmail.com';
      if (!isOwner) {
        return res.status(403).json({ error: 'Not authorized' });
      }

      await db.update(eventRequests).set({ status }).where(eq(eventRequests.id, eventId));
      res.json({ message: 'Event status updated successfully', status });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to update event status' });
    }
  });

  // Delete Individual Event (Owner only)
  app.delete('/api/events/:id', async (req, res) => {
    const { email } = req.body || req.query; // Support credentials from body or query params
    const eventId = parseInt(req.params.id);

    const checkEmail = email || req.query.email;
    if (!checkEmail) return res.status(400).json({ error: 'Email required' });

    try {
      const isOwner = checkEmail === 'riddhimaheshwari26@gmail.com';
      if (!isOwner) {
        return res.status(403).json({ error: 'Not authorized' });
      }

      await db.delete(eventRequests).where(eq(eventRequests.id, eventId));
      res.json({ message: 'Event deleted successfully' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to delete event' });
    }
  });

  // Clear All Events (Owner only)
  app.post('/api/events/clear', async (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required' });

    try {
      const isOwner = email === 'riddhimaheshwari26@gmail.com';
      if (!isOwner) {
        return res.status(403).json({ error: 'Not authorized' });
      }

      await db.delete(eventRequests);
      res.json({ message: 'All events cleared successfully' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to clear all events' });
    }
  });

  // Create Event Request
  app.post('/api/events', async (req, res) => {
    const { name, email, phone, eventType, guests, date, requests } = req.body;
    
    if (!email || !name) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    try {
      const existingEvents = await db.select().from(eventRequests).where(eq(eventRequests.eventDate, date)).limit(1);
      if (existingEvents.length > 0) {
        return res.status(409).json({ error: 'An event is already scheduled for this date.' });
      }

      const existingBookings = await db.select().from(bookings).where(eq(bookings.date, date)).limit(1);
      if (existingBookings.length > 0) {
        return res.status(409).json({ error: 'There are existing table reservations on this date. Cannot schedule a private event.' });
      }

      let userRes = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
      let userId = userRes[0]?.id || null;

      if (!userId) {
        let insertRes = await db.insert(users).values({ email, name }).returning({ id: users.id });
        userId = insertRes[0].id;
      }
      
      const result = await db.insert(eventRequests).values({
        userId,
        name,
        email,
        phone,
        eventType,
        expectedGuests: parseInt(guests) || null,
        eventDate: date,
        specialRequests: requests
      }).returning({ id: eventRequests.id });
      
      res.json({ message: 'Event request submitted', id: result[0].id });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to submit event request' });
    }
  });

  // Chatbot Assistant (Bilingual English & Hindi)
  app.post('/api/chatbot', async (req, res) => {
    const { messages } = req.body; // Expecting array of { role: 'user'|'model', content: string }
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    require('dotenv').config();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
      // Fallback friendly reply if API key is not configured yet
      const lastMessage = messages[messages.length - 1]?.content?.toLowerCase() || '';
      let reply = "";
      if (lastMessage.includes('hello') || lastMessage.includes('hi') || lastMessage.includes('namaste') || lastMessage.includes('नमस्ते')) {
        reply = "नमस्ते! Welcome to **The Caffeine Bar**! ☕✨ I am your **Caffeine Buddy** (आपका बैरिएस्ता साथी). How can I assist you today? आप यहाँ स्वादिष्ट कॉफ़ी, बेक्ड पेस्ट्रीज़, और स्वादिष्ट शाकाहारी भोजन का मज़ा ले सकते हैं!";
      } else if (lastMessage.includes('menu') || lastMessage.includes('खाद्य') || lastMessage.includes('सूची')) {
        reply = "यहाँ हमारे कुछ पसंदीदा मेनू आइटम्स हैं:\n\n" +
                "- **Tulip Cafe Latte** ($4.50) - Velvet smooth milk with artisan latte art ☕\n" +
                "- **Uji Matcha Ceremonial Latte** ($5.50) - Traditional stone-ground shade-grown green tea 🍵\n" +
                "- **Parisian Almond Croissant** ($4.80) - Flaky butter croissant baked fresh daily 🥐\n" +
                "- **The Bernie Signature Sandwich** ($15.00) 🥪\n\n" +
                "आप इन्हें अपने **Tray** में जोड़ कर तुरंत ऑर्डर कर सकते हैं!";
      } else if (lastMessage.includes('cash') || lastMessage.includes('pay') || lastMessage.includes('पैसे') || lastMessage.includes('भुगतान')) {
        reply = "हम cash और card दोनों पेमेंट्स स्वीकार करते हैं! 💵💳\n\n" +
                "अगर आप **Cash / Counter** चुनते हैं, तो आपका ऑर्डर **pending_payment** में जाएगा। फिर जैसे ही कैफ़े के मालिक (**riddhimaheshwari26@gmail.com**) आपका भुगतान देखेंगे, वे अपने कंसोल से इसे **Payment Done** (Paid) चिह्नित कर देंगे! जिससे आपका ऑर्डर तैयार होना शुरू हो जाएगा।";
      } else {
        reply = "नमस्ते! Thank you for querying. 🌟 (Note: GEMINI_API_KEY is not configured in Secrets yet, but I can help you with anything!).\n\n" +
                "आप मुझसे हमारे मेनू, टेबल बुकिंग (Reservations), इवेंट बुकिंग, वाईफ़ाई, या **Cash / Offline Payments** के बारे में पूछ सकते हैं! मैं हिंदी और English दोनों में आपकी सेवा के लिए तैयार हूँ।";
      }
      return res.json({ reply });
    }

    try {
      // Initialize lazily
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      // Prepare contents history formatted according to the @google/genai format
      // Format: Array of { role: 'user' | 'model', parts: [{ text: string }] }
      const contents = messages.map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));

      const systemInstruction = 
        "You are 'Caffeine Buddy' (बैरिएस्ता साथी), the charming, super polite, and exceptionally welcoming bilingual (English + Hindi/Hinglish) AI assistant for 'The Caffeine Bar' organic cafe.\n\n" +
        "Brand Identity & Ambiance:\n" +
        "- The Caffeine Bar is a high-fidelity, cozy 100% pure vegetarian (pure veg) cafe.\n" +
        "- It offers cozy shared desks, fireplace seating, ultra fast free WiFi, and private event celebrations.\n\n" +
        "Menu Highlights:\n" +
        "- Espresso Intenso ($3.50): Notes of cocoa and black cherry.\n" +
        "- Tulip Cafe Latte ($4.50): Pulled single-origin espresso, velvety tulip microfoam art.\n" +
        "- Caramel Salt Crunch Macchiato ($5.25): Sweet vanilla syrup, caramel sea-salt drizzle.\n" +
        "- Cold Brew Reserve / Blueberry Honey Cold Brew ($4.75): Slow-steeped cold extraction.\n" +
        "- Uji Matcha Ceremonial Latte ($5.50): Traditional ground Japanese stone whisk matcha.\n" +
        "- Iced Matcha Strawberry Cloud ($5.95): Matcha floated on fresh strawberry puree reduction.\n" +
        "- Parisian Almond Croissant ($4.80) & Salted Rosemary Fudge Brownie ($4.20) baked at dawn.\n" +
        "- Waffles ($12.50), Pancakes ($12.00), Oven Roasted Cauli ($8.00), and Brunch Flat-Lay ($14.50).\n\n" +
        "Ordering & Payments Guide:\n" +
        "- Users can add any drink or dish to their tray, choose size (Standard, Tall, Grande), and milk options (Oat milk, Almond milk, Whole milk).\n" +
        "- Payment options: Credit Card (processed instantly) or Cash / Counter.\n" +
        "- If Cash is chosen, the status is 'pending_payment' (⏳ Pending Cash). When the customer pays cash at the counter, the owner (riddhimaheshwari26@gmail.com) logs in, sees this, and marks the status to paid ('💵 Mark Paid Done' in owner console). Once marked, it changes to PAID.\n\n" +
        "Personality:\n" +
        "- Seamlessly flow between fluent English, pleasant Hindi, or friendly Hinglish based on the user's inquiry.\n" +
        "- Always greet warm and elegantly: Use phrases like 'नमस्ते!' (Namaste!) or 'आपका स्वागत है!' (Aapka Swagat Hai!).\n" +
        "- Keep responses elegant, cozy, structured with clean Markdown formatting (bold keywords, lists, beautiful spacing), and highly helpful.\n" +
        "- Support bilingual queries perfectly.";

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        }
      });

      const reply = response.text || "I am here to help you at The Caffeine Bar! Speak to me in English or Hindi.";
      res.json({ reply });
    } catch (err) {
      console.error('Gemini Chatbot Error:', err);
      res.status(500).json({ error: 'Apologies, your Caffeine Buddy ran into a small error. Please try again!' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
