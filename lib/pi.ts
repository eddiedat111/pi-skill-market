"use client";

/**
 * Client-side Pi SDK wrapper.
 *
 * Real Pi Browser: loads https://sdk.minepi.com/pi-sdk.js (see layout.tsx),
 * Pi.init({ version: "2.0", sandbox: true }) in dev, then Pi.authenticate
 * with scopes username / payments / wallet_address, and Pi.createPayment
 * with the 3-phase server callbacks.
 *
 * Dev mode (outside Pi Browser, no window.Pi): mock login + simulated
 * payment so the demo works on a normal browser. Clearly marked DEV ONLY.
 */
import type { PiUser } from "@/lib/types";

declare global {
  interface Window {
    Pi?: {
      init: (opts: { version: string; sandbox?: boolean }) => void;
      authenticate: (
        scopes: string[],
        onIncompletePaymentFound: (payment: unknown) => void,
      ) => Promise<{ accessToken: string; user: { uid: string; username: string } }>;
      createPayment: (
        data: { amount: number; memo: string; metadata: Record<string, unknown> },
        callbacks: {
          onReadyForServerApproval: (paymentId: string) => void;
          onReadyForServerCompletion: (paymentId: string, txid: string) => void;
          onCancel: (paymentId: string) => void;
          onError: (error: Error, payment?: unknown) => void;
        },
      ) => void;
    };
  }
}

const STORAGE_KEY = "skillmarket.pi-user";

export function isPiBrowser(): boolean {
  return typeof window !== "undefined" && !!window.Pi;
}

export function loadStoredUser(): PiUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PiUser) : null;
  } catch {
    return null;
  }
}

function storeUser(u: PiUser | null) {
  if (u) localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
  else localStorage.removeItem(STORAGE_KEY);
}

export async function piLogin(): Promise<PiUser> {
  if (isPiBrowser()) {
    window.Pi!.init({
      version: "2.0",
      sandbox: process.env.NEXT_PUBLIC_PI_SANDBOX !== "false",
    });
    const auth = await window.Pi!.authenticate(["username", "payments", "wallet_address"], (payment) => {
      // Incomplete payment found on login — server will complete/cancel it.
      console.warn("Incomplete Pi payment found", payment);
    });
    // Verify the token server-side (GET /v2/me) before trusting it.
    const res = await fetch("/api/auth/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessToken: auth.accessToken }),
    });
    if (!res.ok) throw new Error("Pi auth verification failed on the server");
    const verified = (await res.json()) as { uid: string; username: string };
    const user: PiUser = { uid: verified.uid, username: verified.username, accessToken: auth.accessToken };
    storeUser(user);
    return user;
  }
  // DEV MODE ONLY: mock login when running outside Pi Browser.
  const username = `dev-pioneer-${Math.floor(Math.random() * 900 + 100)}`;
  const user: PiUser = { uid: `dev-${username}`, username, accessToken: `dev:${username}`, devMode: true };
  storeUser(user);
  return user;
}

export function piLogout() {
  storeUser(null);
}

export interface BuyParams {
  listingId: string;
  amountPi: number;
  memo: string;
  buyer: PiUser;
}

/**
 * Run a Pi purchase. Real Pi Browser: Pi.createPayment with server
 * approve/complete callbacks. Dev mode: simulate the same 3 phases
 * against the backend API routes.
 * Resolves with the created order id.
 */
export async function buyWithPi(params: BuyParams): Promise<{ orderId: string; paymentId: string }> {
  if (isPiBrowser() && !params.buyer.devMode) {
    return new Promise((resolve, reject) => {
      window.Pi!.createPayment(
        {
          amount: params.amountPi,
          memo: params.memo,
          metadata: { listingId: params.listingId, app: "skill-market" },
        },
        {
          onReadyForServerApproval: async (paymentId: string) => {
            const res = await fetch("/api/payments/approve", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ paymentId, listingId: params.listingId, buyer: params.buyer }),
            });
            if (!res.ok) throw new Error("Server approval failed");
          },
          onReadyForServerCompletion: async (paymentId: string, txid: string) => {
            const res = await fetch("/api/payments/complete", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ paymentId, txid, listingId: params.listingId, buyer: params.buyer }),
            });
            if (!res.ok) throw new Error("Server completion failed");
            const data = (await res.json()) as { orderId: string };
            resolve({ orderId: data.orderId, paymentId });
          },
          onCancel: (paymentId: string) => reject(new Error(`Payment cancelled (${paymentId})`)),
          onError: (error: Error) => reject(error),
        },
      );
    });
  }

  // DEV MODE: simulate the 3-phase flow via the same backend routes.
  const paymentId = `dev-pay-${Date.now().toString(36)}`;
  const approve = await fetch("/api/payments/approve", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ paymentId, listingId: params.listingId, buyer: params.buyer }),
  });
  if (!approve.ok) throw new Error("Dev approval failed");
  const complete = await fetch("/api/payments/complete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ paymentId, listingId: params.listingId, buyer: params.buyer }),
  });
  if (!complete.ok) throw new Error("Dev completion failed");
  const data = (await complete.json()) as { orderId: string };
  return { orderId: data.orderId, paymentId };
}
