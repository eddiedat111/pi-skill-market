import { describe, expect, it } from "vitest";
import {
  applyRating,
  escrowDeadline,
  isEscrowExpired,
  releaseEscrow,
  sellerHeldAmount,
  sellerRevenue,
  sweepExpiredEscrow,
  canConfirmDelivery,
} from "@/lib/escrow";
import type { Listing, Order } from "@/lib/types";

function makeOrder(over: Partial<Order> = {}): Order {
  const now = new Date("2026-12-07T10:00:00.000Z");
  return {
    id: "ord-1",
    listingId: "lst-1",
    listingTitle: "Test Template",
    buyerUid: "buyer-1",
    buyerUsername: "buyer",
    sellerUid: "seller-1",
    sellerUsername: "seller",
    amountPi: 10,
    paymentId: "pay-1",
    status: "held",
    escrowDeadline: escrowDeadline(now, 72).toISOString(),
    createdAt: now.toISOString(),
    paymentState: "completed",
    ...over,
  };
}

describe("escrowDeadline", () => {
  it("adds the hold window to creation time", () => {
    const d = escrowDeadline(new Date("2026-12-07T10:00:00.000Z"), 72);
    expect(d.toISOString()).toBe("2026-12-10T10:00:00.000Z");
  });
});

describe("isEscrowExpired", () => {
  it("false before deadline, true after", () => {
    const o = makeOrder();
    expect(isEscrowExpired(o, new Date("2026-12-09T10:00:00.000Z"))).toBe(false);
    expect(isEscrowExpired(o, new Date("2026-12-10T10:00:01.000Z"))).toBe(true);
  });
  it("never expires a released order", () => {
    const o = makeOrder({ status: "released" });
    expect(isEscrowExpired(o, new Date("2027-01-01T00:00:00.000Z"))).toBe(false);
  });
});

describe("releaseEscrow / canConfirmDelivery", () => {
  it("buyer can confirm a held order; seller cannot", () => {
    const o = makeOrder();
    expect(canConfirmDelivery(o, "buyer-1")).toBe(true);
    expect(canConfirmDelivery(o, "seller-1")).toBe(false);
  });
  it("release flips status and stamps releasedAt; double release is rejected", () => {
    const o = makeOrder();
    const released = releaseEscrow(o, new Date("2026-12-08T00:00:00.000Z"));
    expect(released?.status).toBe("released");
    expect(released?.releasedAt).toBe("2026-12-08T00:00:00.000Z");
    expect(releaseEscrow(released!, new Date())).toBeNull();
  });
});

describe("sweepExpiredEscrow", () => {
  it("releases only expired held orders", () => {
    const now = new Date("2026-12-11T00:00:00.000Z");
    const orders = [
      makeOrder({ id: "a" }),
      makeOrder({ id: "b", escrowDeadline: "2026-12-20T00:00:00.000Z" }),
      makeOrder({ id: "c", status: "released" }),
    ];
    const swept = sweepExpiredEscrow(orders, now);
    expect(swept.find((o) => o.id === "a")!.status).toBe("released");
    expect(swept.find((o) => o.id === "b")!.status).toBe("held");
    expect(swept.find((o) => o.id === "c")!.status).toBe("released");
  });
});

describe("sellerRevenue / sellerHeldAmount", () => {
  it("counts only released orders as revenue, held as escrow", () => {
    const orders = [
      makeOrder({ id: "a", amountPi: 10, status: "released" }),
      makeOrder({ id: "b", amountPi: 5, status: "held" }),
      makeOrder({ id: "c", amountPi: 7, status: "released", sellerUid: "other" }),
    ];
    expect(sellerRevenue(orders, "seller-1")).toBe(10);
    expect(sellerHeldAmount(orders, "seller-1")).toBe(5);
  });
});

describe("applyRating", () => {
  it("accumulates rating sum/count and rejects out-of-range ratings", () => {
    const l: Listing = {
      id: "lst-1", title: "T", description: "D", category: "template", pricePi: 1,
      sellerUsername: "s", sellerUid: "s1", deliverable: "x", tags: [],
      createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z",
      sales: 0, ratingSum: 9, ratingCount: 2,
    };
    const updated = applyRating(l, 5);
    expect(updated.ratingSum).toBe(14);
    expect(updated.ratingCount).toBe(3);
    expect(() => applyRating(l, 0)).toThrow();
    expect(() => applyRating(l, 6)).toThrow();
    expect(() => applyRating(l, 4.5)).toThrow();
  });
});
