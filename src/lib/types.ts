export interface ReceiptItem {
  id: string;
  name: string;
  price: number;
  assignedTo: string[];
}

export interface Person {
  id: string;
  name: string;
}

export interface Split {
  personId: string;
  personName: string;
  items: { name: string; amount: number }[];
  total: number;
}

export interface ExtractedReceipt {
  items: { name: string; price: number }[];
  subtotal: number | null;
  tax: number | null;
  tip: number | null;
  total: number | null;
}
