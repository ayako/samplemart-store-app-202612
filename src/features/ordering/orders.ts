export interface Order {
  id: string;
  supplier: string;
  itemCount: number;
  status: "発注済み" | "下書き";
  orderedAt: string;
}

export const initialOrders: Order[] = [
  { id: "ORD-1042", supplier: "北の大地青果", itemCount: 6, status: "発注済み", orderedAt: "本日 09:12" },
  { id: "ORD-1041", supplier: "みなと鮮魚", itemCount: 4, status: "発注済み", orderedAt: "本日 08:45" },
  { id: "ORD-1040", supplier: "まるよし食品", itemCount: 3, status: "下書き", orderedAt: "昨日 16:30" },
];
