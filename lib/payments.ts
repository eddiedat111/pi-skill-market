/**
 * Pi U2A payment state machine (pure logic, no SDK calls).
 *
 * Real flow (Pi.createPayment):
 *   1. frontend creates payment            -> state "created"
 *   2. backend approves via Platform API   -> state "approved"
 *   3. backend completes via Platform API  -> state "completed"
 * Any phase may cancel the payment. The SDK waits for each callback
 * promise before moving to the next phase.
 */
export type PaymentState = "created" | "approved" | "completed" | "cancelled";

const TRANSITIONS: Record<PaymentState, PaymentState[]> = {
  created: ["approved", "cancelled"],
  approved: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export function canTransition(from: PaymentState, to: PaymentState): boolean {
  return TRANSITIONS[from].includes(to);
}

export function transitionPayment(from: PaymentState, to: PaymentState): PaymentState {
  if (!canTransition(from, to)) {
    throw new Error(`Invalid payment transition: ${from} -> ${to}`);
  }
  return to;
}

/** Build the memo shown in the Pi wallet for a purchase. */
export function paymentMemo(listingTitle: string): string {
  const t = listingTitle.length > 80 ? `${listingTitle.slice(0, 77)}...` : listingTitle;
  return `Skill Market: ${t}`;
}

/** Pi amounts must be positive with at most 7 decimal places (Platform API rule). */
export function isValidPiAmount(amount: number): boolean {
  if (!Number.isFinite(amount) || amount <= 0) return false;
  return Number(amount.toFixed(7)) === amount;
}
