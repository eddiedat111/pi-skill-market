import type { Listing, Order } from "./types";

/** Escrow hold window in hours. Buyer confirms delivery, else auto-release. */
export const DEFAULT_ESCROW_HOURS = 72;

/** Pure: deadline for an order created now. */
export function escrowDeadline(createdAt: Date, holdHours = DEFAULT_ESCROW_HOURS): Date {
  return new Date(createdAt.getTime() + holdHours * 60 * 60 * 1000);
}

/** Pure: is a held order past its escrow deadline? */
export function isEscrowExpired(order: Order, now = new Date()): boolean {
  return order.status === "held" && new Date(order.escrowDeadline).getTime() <= now.getTime();
}

/** Pure: can this buyer confirm delivery (release escrow)? */
export function canConfirmDelivery(order: Order, buyerUid: string): boolean {
  return order.status === "held" && order.buyerUid === buyerUid;
}

/** Pure: release escrow — returns the updated order, or null if not allowed. */
export function releaseEscrow(order: Order, now = new Date()): Order | null {
  if (order.status !== "held") return null;
  return { ...order, status: "released", releasedAt: now.toISOString() };
}

/** Pure: sweep — release every expired held order. Returns updated orders. */
export function sweepExpiredEscrow(orders: Order[], now = new Date()): Order[] {
  return orders.map((o) => (isEscrowExpired(o, now) ? (releaseEscrow(o, now) as Order) : o));
}

/** Pure: seller revenue = sum of released orders for that seller. */
export function sellerRevenue(orders: Order[], sellerUid: string): number {
  return orders
    .filter((o) => o.sellerUid === sellerUid && o.status === "released")
    .reduce((sum, o) => sum + o.amountPi, 0);
}

/** Pure: amount currently held in escrow for a seller. */
export function sellerHeldAmount(orders: Order[], sellerUid: string): number {
  return orders
    .filter((o) => o.sellerUid === sellerUid && o.status === "held")
    .reduce((sum, o) => sum + o.amountPi, 0);
}

/** Pure: apply a confirmed rating to a listing (ratingSum / ratingCount). */
export function applyRating(listing: Listing, rating: number): Listing {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error("Rating must be an integer between 1 and 5");
  }
  return {
    ...listing,
    ratingSum: listing.ratingSum + rating,
    ratingCount: listing.ratingCount + 1,
  };
}
