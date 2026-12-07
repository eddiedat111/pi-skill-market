/**
 * Server-side Pi Platform API client (https://api.minepi.com, v2).
 * The Server API Key (PI_API_KEY) lives ONLY here — never in client code.
 * In dev mode (no key or PI_DEV_MODE=true) calls are simulated so the
 * full purchase flow can be demoed outside Pi Browser.
 */

const PLATFORM_API = "https://api.minepi.com";

export const devMode =
  process.env.PI_DEV_MODE !== "false" && (!process.env.PI_API_KEY || process.env.PI_API_KEY === "");

export interface PlatformPayment {
  identifier: string;
  user_uid: string;
  amount: number;
  memo: string;
  metadata: Record<string, unknown>;
  from_address: string;
  to_address: string;
  direction: string;
  created_at: string;
  network: string;
  status: {
    developer_approved: boolean;
    transaction_verified: boolean;
    developer_completed: boolean;
    cancelled: boolean;
    user_cancelled: boolean;
  };
  transaction: { txid: string | null; verified: boolean; _link: string | null } | null;
}

async function platformFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const key = process.env.PI_API_KEY;
  if (!key) throw new Error("PI_API_KEY is not configured");
  const res = await fetch(`${PLATFORM_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Key ${key}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Platform API ${path} failed (${res.status}): ${body.slice(0, 200)}`);
  }
  return (await res.json()) as T;
}

/** Verify an access token and return the Pi user (GET /v2/me). */
export async function verifyAccessToken(
  accessToken: string,
): Promise<{ uid: string; username: string }> {
  if (accessToken.startsWith("dev:")) {
    if (!devMode) throw new Error("Dev tokens are not accepted outside dev mode");
    const username = accessToken.slice(4) || "dev-pioneer";
    return { uid: `dev-${username}`, username };
  }
  const me = await platformFetch<{ uid: string; username: string }>("/v2/me", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return me;
}

/** Fetch a payment from the Platform API (GET /v2/payments/:id). */
export async function getPayment(paymentId: string): Promise<PlatformPayment> {
  if (devMode || paymentId.startsWith("dev-")) {
    return {
      identifier: paymentId,
      user_uid: "dev-user",
      amount: 0,
      memo: "dev-mode payment",
      metadata: {},
      from_address: "",
      to_address: "",
      direction: "user_to_app",
      created_at: new Date().toISOString(),
      network: "Pi Testnet",
      status: {
        developer_approved: false,
        transaction_verified: true,
        developer_completed: false,
        cancelled: false,
        user_cancelled: false,
      },
      transaction: null,
    };
  }
  return platformFetch<PlatformPayment>(`/v2/payments/${paymentId}`);
}

/** Approve a payment (POST /v2/payments/:id/approve). */
export async function approvePayment(paymentId: string): Promise<void> {
  if (devMode || paymentId.startsWith("dev-")) return; // simulated
  await platformFetch(`/v2/payments/${paymentId}/approve`, { method: "POST" });
}

/** Complete a payment (POST /v2/payments/:id/complete). */
export async function completePayment(paymentId: string, txid?: string): Promise<void> {
  if (devMode || paymentId.startsWith("dev-")) return; // simulated
  await platformFetch(`/v2/payments/${paymentId}/complete`, {
    method: "POST",
    body: JSON.stringify(txid ? { txid } : {}),
  });
}
