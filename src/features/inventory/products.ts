import type { Product } from "./types";

export const initialProducts: Product[] = [
  { id: "P-001", name: "りんご", category: "青果", priceInYen: 158, stockQuantity: 18, daysUntilExpiration: 2, unit: "個" },
  { id: "P-002", name: "ほうれん草", category: "青果", priceInYen: 198, stockQuantity: 7, daysUntilExpiration: 0, unit: "束" },
  { id: "P-003", name: "トマト", category: "青果", priceInYen: 298, stockQuantity: 14, daysUntilExpiration: 1, unit: "パック" },
  { id: "P-004", name: "きゅうり", category: "青果", priceInYen: 128, stockQuantity: 23, daysUntilExpiration: 3, unit: "本" },
  { id: "P-005", name: "いちご", category: "青果", priceInYen: 498, stockQuantity: 15, daysUntilExpiration: 0, unit: "パック" },
  { id: "P-006", name: "レタス", category: "青果", priceInYen: 178, stockQuantity: 9, daysUntilExpiration: 1, unit: "個" },
  { id: "P-007", name: "ぶどう", category: "青果", priceInYen: 598, stockQuantity: 4, daysUntilExpiration: 2, unit: "房" },
  { id: "P-008", name: "まぐろ刺身", category: "鮮魚", priceInYen: 680, stockQuantity: 5, daysUntilExpiration: 0, unit: "パック" },
  { id: "P-009", name: "鮭切り身", category: "鮮魚", priceInYen: 398, stockQuantity: 12, daysUntilExpiration: 1, unit: "切" },
  { id: "P-010", name: "あじ", category: "鮮魚", priceInYen: 258, stockQuantity: 8, daysUntilExpiration: 0, unit: "尾" },
  { id: "P-011", name: "鶏もも肉", category: "精肉", priceInYen: 398, stockQuantity: 5, daysUntilExpiration: 0, unit: "パック" },
  { id: "P-012", name: "豚こま切れ", category: "精肉", priceInYen: 298, stockQuantity: 12, daysUntilExpiration: 1, unit: "パック" },
  { id: "P-013", name: "牛ひき肉", category: "精肉", priceInYen: 428, stockQuantity: 6, daysUntilExpiration: 2, unit: "パック" },
  { id: "P-014", name: "焼き鳥盛り合わせ", category: "惣菜", priceInYen: 398, stockQuantity: 15, daysUntilExpiration: 0, unit: "パック" },
  { id: "P-015", name: "ポテトサラダ", category: "惣菜", priceInYen: 238, stockQuantity: 8, daysUntilExpiration: 1, unit: "パック" },
  { id: "P-016", name: "牛乳", category: "日配", priceInYen: 228, stockQuantity: 20, daysUntilExpiration: 1, unit: "本" },
  { id: "P-017", name: "ヨーグルト", category: "日配", priceInYen: 168, stockQuantity: 13, daysUntilExpiration: 2, unit: "個" },
  { id: "P-018", name: "食パン", category: "日配", priceInYen: 158, stockQuantity: 10, daysUntilExpiration: 0, unit: "斤" },
  { id: "P-019", name: "カレールー", category: "グロサリー", priceInYen: 248, stockQuantity: 16, daysUntilExpiration: 30, unit: "箱" },
  { id: "P-020", name: "パスタ", category: "グロサリー", priceInYen: 198, stockQuantity: 22, daysUntilExpiration: 90, unit: "袋" },
];
