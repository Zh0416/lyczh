export interface FoodItem {
  id: number;
  type: string;
  name: string;
  ingredients: string[];
  image: string;
}

export interface ShoppingCartExpose {
  cartItems: FoodItem[];
  isInCart: (item: FoodItem) => boolean;
  addToCart: (item: FoodItem) => void;
  removeFromCart: (item: FoodItem) => void;
  getCartItems: () => FoodItem[];
}