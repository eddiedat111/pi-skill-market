export type Category =
  | "template"
  | "prompt-pack"
  | "code-snippet"
  | "design-asset"
  | "checklist";

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "template", label: "Templates" },
  { id: "prompt-pack", label: "Prompt Packs" },
  { id: "code-snippet", label: "Code Snippets" },
  { id: "design-asset", label: "Design Assets" },
  { id: "checklist", label: "Checklists" },
];

export interface Listing {
  id: string;
  title: string;
  description: string;
  category: Category;
  /** Price in Pi (π). Pi only — no fiat, no other token. */
  pricePi: number;
  sellerUsername: string;
  sellerUid: string;
  /** What the buyer receives (deliverable summary, e.g. download link text). */
  deliverable: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  sales: number;
  ratingSum: number;
  ratingCount: number;
}

export type OrderStatus = "held" | "released" | "refunded" | "cancelled";

export interface Order {
  id: string;
  listingId: string;
  listingTitle: string;
  buyerUid: string;
  buyerUsername: string;
  sellerUid: string;
  sellerUsername: string;
  amountPi: number;
  /** Pi Platform payment id (or dev-mode id "dev-<uuid>"). */
  paymentId: string;
  status: OrderStatus;
  /** Escrow deadline: buyer confirms delivery before this, else auto-release. */
  escrowDeadline: string;
  createdAt: string;
  releasedAt?: string;
  /** Payment flow state (Pi U2A 3-phase flow). */
  paymentState: "created" | "approved" | "completed" | "cancelled";
}

export interface Review {
  id: string;
  listingId: string;
  orderId: string;
  reviewerUid: string;
  reviewerUsername: string;
  rating: number; // 1..5
  comment: string;
  createdAt: string;
}

export type AuditAction =
  | "listing.created"
  | "listing.updated"
  | "payment.created"
  | "payment.approved"
  | "payment.completed"
  | "order.held"
  | "order.released"
  | "order.refunded"
  | "order.cancelled"
  | "review.created";

export interface AuditEntry {
  id: string;
  at: string;
  action: AuditAction;
  actorUid: string;
  actorUsername: string;
  orderId?: string;
  listingId?: string;
  paymentId?: string;
  amountPi?: number;
  detail: string;
}

export interface StoreData {
  listings: Listing[];
  orders: Order[];
  reviews: Review[];
  audit: AuditEntry[];
}

export interface PiUser {
  uid: string;
  username: string;
  accessToken: string;
  /** True only for the dev-mode mock login (never in production). */
  devMode?: boolean;
}

export function averageRating(l: Listing): number {
  return l.ratingCount === 0 ? 0 : l.ratingSum / l.ratingCount;
}
