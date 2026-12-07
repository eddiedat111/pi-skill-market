"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle, Star } from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import type { AuditEntry, Order } from "@/lib/types";

export default function LibraryPage() {
  const { user, login } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [reviewDraft, setReviewDraft] = useState<Record<string, { rating: number; comment: string }>>({});
  const [notice, setNotice] = useState("");

  async function refresh() {
    if (!user) return;
    const [o, a] = await Promise.all([
      fetch(`/api/orders?uid=${user.uid}&role=buyer`).then((r) => r.json()),
      fetch(`/api/audit?uid=${user.uid}`).then((r) => r.json()),
    ]);
    setOrders(o.orders ?? []);
    setAudit(a.audit ?? []);
  }

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (!user) {
    return (
      <div className="panel" style={{ maxWidth: 560 }}>
        <h2>My Library</h2>
        <p>Sign in with Pi to see your purchases, confirm deliveries and leave reviews.</p>
        <button className="btn btn-primary" onClick={() => void login()}>
          Sign in with Pi
        </button>
      </div>
    );
  }

  async function confirmDelivery(orderId: string) {
    const res = await fetch(`/api/orders/${orderId}/confirm`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ buyerUid: user!.uid }),
    });
    if (res.ok) {
      setNotice("Delivery confirmed — Pi released to the seller.");
      await refresh();
    } else {
      setNotice(`Could not confirm: ${(await res.json()).error}`);
    }
  }

  async function submitReview(order: Order) {
    const d = reviewDraft[order.id] ?? { rating: 5, comment: "" };
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        listingId: order.listingId,
        orderId: order.id,
        reviewerUid: user!.uid,
        reviewerUsername: user!.username,
        rating: d.rating,
        comment: d.comment,
      }),
    });
    if (res.ok) {
      setNotice("Review submitted. Thank you!");
      await refresh();
    } else {
      setNotice(`Review failed: ${(await res.json()).error}`);
    }
  }

  return (
    <>
      <h1>My Library</h1>
      <p style={{ color: "var(--muted)" }}>
        Purchases by <strong>@{user.username}</strong>. Pi stays in escrow until you confirm
        delivery — or auto-releases 72h after purchase.
      </p>
      {notice && <div className="notice ok">{notice}</div>}

      {orders.length === 0 ? (
        <p className="empty">No purchases yet. Browse the marketplace to buy your first skill.</p>
      ) : (
        <div className="panel" style={{ marginBottom: 24 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Escrow deadline</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link href={`/listing/${o.listingId}`}>{o.listingTitle}</Link>
                    <br />
                    <small style={{ color: "var(--muted)" }}>Seller @{o.sellerUsername}</small>
                  </td>
                  <td>π {o.amountPi}</td>
                  <td>
                    <span className={`status ${o.status}`}>{o.status}</span>
                    <br />
                    <small style={{ color: "var(--muted)" }}>payment: {o.paymentState}</small>
                  </td>
                  <td>
                    {o.status === "held" ? new Date(o.escrowDeadline).toLocaleString() : o.releasedAt ? new Date(o.releasedAt).toLocaleString() : "—"}
                  </td>
                  <td>
                    {o.status === "held" && (
                      <button className="btn btn-sm btn-primary" onClick={() => void confirmDelivery(o.id)}>
                        <CheckCircle size={13} /> Confirm delivery
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {orders.filter((o) => o.status === "released").length > 0 && (
        <div className="panel" style={{ marginBottom: 24 }}>
          <h3>Rate your purchases</h3>
          {orders
            .filter((o) => o.status === "released")
            .map((o) => {
              const d = reviewDraft[o.id] ?? { rating: 5, comment: "" };
              return (
                <div key={o.id} className="review">
                  <strong>{o.listingTitle}</strong>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 8, flexWrap: "wrap" }}>
                    <select
                      value={d.rating}
                      onChange={(e) => setReviewDraft({ ...reviewDraft, [o.id]: { ...d, rating: Number(e.target.value) } })}
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} ★
                        </option>
                      ))}
                    </select>
                    <input
                      placeholder="What did you think? (optional)"
                      value={d.comment}
                      style={{ flex: 1, minWidth: 200 }}
                      onChange={(e) => setReviewDraft({ ...reviewDraft, [o.id]: { ...d, comment: e.target.value } })}
                    />
                    <button className="btn btn-sm" onClick={() => void submitReview(o)}>
                      <Star size={13} /> Submit review
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      )}

      <div className="panel">
        <h3>Transaction audit log</h3>
        {audit.length === 0 ? (
          <p style={{ color: "var(--muted)", fontSize: 14 }}>No transactions yet.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>When</th>
                <th>Event</th>
                <th>Detail</th>
              </tr>
            </thead>
            <tbody>
              {audit.map((a) => (
                <tr key={a.id}>
                  <td>{new Date(a.at).toLocaleString()}</td>
                  <td>{a.action}</td>
                  <td>{a.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
