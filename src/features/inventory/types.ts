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

export const markdownCategories: readonly ProductCategory[] = [
  "青果",
  "鮮魚",
  "精肉",
  "惣菜",
];

export function isMarkdownCategory(category: ProductCategory): boolean {
  return markdownCategories.includes(category);
}
