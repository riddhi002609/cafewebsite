import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  name: text('name'),
  createdAt: integer('created_at', { mode: 'timestamp' }).defaultNow(),
});

export const bookings = sqliteTable('bookings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').references(() => users.id),
  date: text('date').notNull(),
  time: text('time').notNull(),
  guests: integer('guests').notNull(),
  specialRequests: text('special_requests'),
  status: text('status').default('confirmed'),
  createdAt: integer('created_at', { mode: 'timestamp' }).defaultNow(),
});

export const orders = sqliteTable('orders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').references(() => users.id),
  totalAmount: real('total_amount').notNull(),
  address: text('address'),
  notes: text('notes'),
  status: text('status').default('pending'),
  paymentMethod: text('payment_method').default('credit_card'),
  createdAt: integer('created_at', { mode: 'timestamp' }).defaultNow(),
});

export const orderItems = sqliteTable('order_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderId: integer('order_id').references(() => orders.id),
  itemId: text('item_id').notNull(),
  itemName: text('item_name').notNull(),
  quantity: integer('quantity').notNull(),
  price: real('price').notNull(),
  size: text('size'),
  milkType: text('milk_type'),
});

export const eventRequests = sqliteTable('event_requests', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').references(() => users.id),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  eventType: text('event_type'),
  expectedGuests: integer('expected_guests'),
  eventDate: text('event_date'),
  specialRequests: text('special_requests'),
  status: text('status').default('pending'),
  isPublic: integer('is_public', { mode: 'boolean' }).default(false),
  createdAt: integer('created_at', { mode: 'timestamp' }).defaultNow(),
});
