export type ProductCategory =
  | "青果"
  | "鮮魚"
  | "精肉"
  | "惣菜"
  | "日配"
  | "グロサリー";

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  priceInYen: number;
  stockQuantity: number;
  daysUntilExpiration: number;
  unit: string;
}

export const freshCategories: readonly ProductCategory[] = [
  "青果",
  "鮮魚",
  "精肉",
  "惣菜",
];

export function isFreshCategory(category: ProductCategory): boolean {
  return freshCategories.includes(category);
}
