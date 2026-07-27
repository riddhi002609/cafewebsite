import { MenuItem } from './types';

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'c1',
    name: 'Espresso Intenso',
    category: 'coffee',
    description: 'Double shot of our house signature dark roast blend. Rich crema with notes of cocoa and black cherry.',
    price: 3.50,
    image: '/src/assets/images/espresso_intenso_1781974826067.jpg',
    tags: ['Warm', 'Strong'],
    rating: 4.8,
    popular: true
  },
  {
    id: 'c2',
    name: 'Tulip Cafe Latte',
    category: 'coffee',
    description: 'Single-origin espresso pulled over velvety steamed milk, crowned with intricate artisan tulip microfoam art.',
    price: 4.50,
    image: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?w=600&auto=format&fit=crop&q=80',
    tags: ['Warm', 'Velvety'],
    rating: 4.9,
    popular: true
  },
  {
    id: 'c3',
    name: 'Caramel Salt Crunch Macchiato',
    category: 'coffee',
    description: 'Freshly steamed milk with vanilla-infused syrup, marked with espresso and drizzled with buttery caramel and sea-salt flakes.',
    price: 5.25,
    image: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?w=600&auto=format&fit=crop&q=80',
    tags: ['Iced', 'Sweet'],
    rating: 4.7
  },
  {
    id: 'c4',
    name: 'Cold Brew Reserve',
    category: 'coffee',
    description: 'Locally sourced heirloom beans slow-steeped in cold spring water for 24 hours. Exceptionally smooth and naturally sweet flavor profile.',
    price: 4.75,
    image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=600&auto=format&fit=crop&q=80',
    tags: ['Iced', 'Mild'],
    rating: 4.6
  },
  {
    id: 'm1',
    name: 'Uji Matcha Ceremonial Latte',
    category: 'matcha',
    description: 'Authentic shade-grown Uji stone-ground green tea whisked traditionally, poured over cream or hot oat milk with organic honey tap.',
    price: 5.50,
    image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=600&auto=format&fit=crop&q=80',
    tags: ['Warm', 'Vegan', 'Superfood'],
    rating: 4.9,
    popular: true
  },
  {
    id: 'm2',
    name: 'Iced Matcha Strawberry Cloud',
    category: 'matcha',
    description: 'Pure ceremonial matcha floated over sweet organic strawberry puree reduction and chilled whole milk cream.',
    price: 5.95,
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600&auto=format&fit=crop&q=80',
    tags: ['Iced', 'Sweet', 'Premium'],
    rating: 4.8
  },
  {
    id: 'p1',
    name: 'Parisian Almond Croissant',
    category: 'pastry',
    description: 'Classic flaky butter croissant, filled with house almond frangipane paste, topped with golden toasted almond slices and powdered sugar.',
    price: 4.80,
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&auto=format&fit=crop&q=80',
    tags: ['Warm', 'Baked Daily'],
    rating: 4.9,
    popular: true
  },
  {
    id: 'p2',
    name: 'Salted Rosemary Fudge Brownie',
    category: 'pastry',
    description: 'Decadent dark chocolate fudge brownie with a pinch of fresh organic rosemary needle infusion and fleur de sel flakes.',
    price: 4.20,
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&auto=format&fit=crop&q=80',
    tags: ['Sweet', 'Rich'],
    rating: 4.5
  },
  {
    id: 's1',
    name: 'The Bernie',
    category: 'sandwich',
    description: 'Try a variety of Haus flavors with our customizable four-bottle kit. Each bottle serves 2-3 drinks.',
    price: 15.00,
    image: '/src/assets/images/the_bernie_1781961400373.jpg',
    tags: ['Best Seller', 'Signature'],
    rating: 4.9,
    popular: true
  },
  {
    id: 's2',
    name: 'Oven Roasted Cauli',
    category: 'sandwich',
    description: 'Light and refreshing, this aperitif is a bright blend of citrus with a subtle kick of fresh jalapeño.',
    price: 8.00,
    image: '/src/assets/images/roasted_cauli_1781961413824.jpg',
    tags: ['Best Seller', 'Fresh'],
    rating: 4.7
  },
  {
    id: 'sp1',
    name: 'Waffles',
    category: 'pastry',
    description: 'Decadent golden waffles topped with rich chocolate sauce, fresh strawberry slices, and an ice cream cone.',
    price: 12.50,
    image: '/src/assets/images/chocolate_waffle_1781964079955.jpg',
    tags: ['Shareable', 'Warm'],
    rating: 4.8
  },
  {
    id: 'sp2',
    name: 'The Brunch Flat-Lay',
    category: 'sandwich',
    description: 'A coffee cup, a plate of avocado toast, a silver Moka espresso pot, and a salt shaker.',
    price: 14.50,
    image: '/src/assets/images/brunch_flat_lay_1781961427463.jpg',
    tags: ['Perfect For Sharing', 'Artisan Choice'],
    rating: 5.0,
    popular: true
  },
  {
    id: 'sp3',
    name: 'Classic Pancakes',
    category: 'pastry',
    description: 'Golden pancakes topped with butter, alongside a glass of milk and a white creamer shaped like a cow.',
    price: 12.00,
    image: '/src/assets/images/classic_pancakes_1781961385422.jpg',
    tags: ['Hearty', 'Popular'],
    rating: 4.8
  }
];

export const CAFE_GALLERY_IMAGES = [
  'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1453614512568-c4024d13c247?w=800&auto=format&fit=crop&q=80'
];

export const TESTIMONIALS = [
  {
    id: '1',
    name: 'Juliet Rivera',
    rating: 5,
    comment: 'The Espresso Intenso has changed my mornings. The atmosphere is warm, the baristas are super talented, and the almond croissants are second to none!',
    date: 'June 18, 2026'
  },
  {
    id: '2',
    name: 'Marcus Sterling',
    rating: 5,
    comment: 'If you haven’t tried the Matcha Strawberry Cloud cold drink, you are seriously missing out. "The Caffeine Bar" has the best cafe design and aesthetic in town.',
    date: 'May 29, 2026'
  },
  {
    id: '3',
    name: 'Chloe Laurent',
    rating: 4,
    comment: 'The perfect remote work spot! Power outlets, fast WiFi, cozy corners, and they serve delicious Truffle Mushroom Baguettes. Absolute recommendation.',
    date: 'April 14, 2026'
  }
];
