import { describe, expect, it } from "vitest";
import { canTransition, isValidPiAmount, paymentMemo, transitionPayment } from "@/lib/payments";

describe("payment state machine (Pi U2A 3-phase flow)", () => {
  it("allows created -> approved -> completed", () => {
    expect(transitionPayment("created", "approved")).toBe("approved");
    expect(transitionPayment("approved", "completed")).toBe("completed");
  });
  it("allows cancelling from created or approved", () => {
    expect(canTransition("created", "cancelled")).toBe(true);
    expect(canTransition("approved", "cancelled")).toBe(true);
  });
  it("rejects skipping phases and any move out of terminal states", () => {
    expect(() => transitionPayment("created", "completed")).toThrow(/Invalid payment transition/);
    expect(() => transitionPayment("completed", "cancelled")).toThrow();
    expect(() => transitionPayment("cancelled", "approved")).toThrow();
    expect(() => transitionPayment("approved", "created")).toThrow();
  });
});

describe("paymentMemo", () => {
  it("prefixes with the app name and truncates long titles", () => {
    expect(paymentMemo("Notion OS")).toBe("Skill Market: Notion OS");
    expect(paymentMemo("x".repeat(200)).length).toBeLessThanOrEqual("Skill Market: ".length + 80);
  });
});

describe("isValidPiAmount", () => {
  it("accepts positive amounts with at most 7 decimals", () => {
    expect(isValidPiAmount(12)).toBe(true);
    expect(isValidPiAmount(0.0000001)).toBe(true);
    expect(isValidPiAmount(0)).toBe(false);
    expect(isValidPiAmount(-5)).toBe(false);
    expect(isValidPiAmount(0.00000001)).toBe(false); // 8 decimals
    expect(isValidPiAmount(NaN)).toBe(false);
  });
});
