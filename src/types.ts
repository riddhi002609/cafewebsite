export interface MenuItem {
  id: string;
  name: string;
  category: 'coffee' | 'matcha' | 'pastry' | 'sandwich' | 'special';
  description: string;
  price: number;
  image: string;
  tags?: string[]; // e.g. ["Vegan", "Gluten-Free", "Warm", "Iced"]
  rating: number;
  popular?: boolean;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  selectedSize: 'Standard' | 'Tall' | 'Grande';
  milkType?: 'Whole' | 'Oat' | 'Almond' | 'None';
}

export interface ReviewAspects {
  food: 'positive' | 'negative';
  place: 'positive' | 'negative';
  service: 'positive' | 'negative';
  peopleFun: 'positive' | 'negative';
  connections: 'positive' | 'negative';
}

export interface Review {
  id: string;
  name: string;
  comment: string;
  date: string;
  aspects: ReviewAspects;
}
