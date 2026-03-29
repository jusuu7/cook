export type CookTab = "today" | "dishes" | "plan" | "prices" | "settings";

export interface Ingredient {
  name: string;
  grams: number;
  price: number;
  required: boolean;
}

export interface Dish {
  id: string;
  name: string;
  cookTime: number;
  fatigueDays: number;
  steps: string[];
  ingredients: Ingredient[];
}

export interface MealLog {
  date: string;
  dishIds: string[];
}

export interface Price {
  id: string;
  name: string;
  pricePer500: number;
}

export interface CookState {
  dishes: Dish[];
  logs: MealLog[];
  prices: Price[];
}

export interface PriceMap {
  [normalizedName: string]: Price;
}

export interface RecommendationResult {
  dish: Dish;
  remaining: number;
  last: string;
}

export interface PlannedDish extends RecommendationResult {
  date: string;
}

export interface ResolvedIngredient extends Ingredient {
  cost: number;
  priceLabel: string;
}

export interface IngredientFormValue {
  name: string;
  grams: string;
  price: string;
}

export interface DishFormValues {
  id: string;
  name: string;
  cookTime: string;
  fatigueDays: string;
  stepsText: string;
  requiredIngredients: IngredientFormValue[];
  optionalIngredients: IngredientFormValue[];
}

export interface PriceFormValues {
  id: string;
  name: string;
  pricePer500: string;
}
