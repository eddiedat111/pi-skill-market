"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { CATEGORIES, type Category, type Listing, type Order } from "@/lib/types";
import { sellerHeldAmount, sellerRevenue } from "@/lib/escrow";

interface Draft {
  title: string;
  description: string;
  category: Category;
  pricePi: string;
  deliverable: string;
  tags: string;
}

const EMPTY_DRAFT: Draft = {
  title: "",
  description: "",
  category: "template",
  pricePi: "",
  deliverable: "",
  tags: "",
};

export default function SellPage() {
  const { user, login } = useAuth();
  const [myListings, setMyListings] = useState<Listing[]>([]);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [saved, setSaved] = useState("");

  async function refresh() {
    if (!user) return;
    const [l, o] = await Promise.all([
      fetch("/api/listings").then((r) => r.json()),
      fetch(`/api/orders?uid=${user.uid}&role=seller`).then((r) => r.json()),
    ]);
    setMyListings((l.listings ?? []).filter((x: Listing) => x.sellerUid === user.uid));
    setMyOrders(o.orders ?? []);
  }

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (!user) {
    return (
      <div className="panel" style={{ maxWidth: 560 }}>
        <h2>Seller dashboard</h2>
        <p>Sign in with Pi to list your digital skills and assets and track your Pi revenue.</p>
        <button className="btn btn-primary" onClick={() => void login()}>
          Sign in with Pi
        </button>
      </div>
    );
  }

  const revenue = sellerRevenue(myOrders, user.uid);
  const held = sellerHeldAmount(myOrders, user.uid);

  function startEdit(l: Listing) {
    setEditingId(l.id);
    setDraft({
      title: l.title,
      description: l.description,
      category: l.category,
      pricePi: String(l.pricePi),
      deliverable: l.deliverable,
      tags: l.tags.join(", "),
    });
    setErrors([]);
    setSaved("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setErrors([]);
    setSaved("");
    const body = {
      ...draft,
      pricePi: Number(draft.pricePi),
      tags: draft.tags.split(",").map((t) => t.trim()).filter(Boolean),
      sellerUid: user.uid,
      sellerUsername: user.username,
    };
    const res = await fetch(editingId ? `/api/listings/${editingId}` : "/api/listings", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrors(data.errors ?? [data.error ?? "Failed to save listing"]);
      return;
    }
    setSaved(editingId ? "Listing updated." : "Listing published!");
    setDraft(EMPTY_DRAFT);
    setEditingId(null);
    await refresh();
  }

  return (
    <>
      <h1>Seller dashboard</h1>
      <p style={{ color: "var(--muted)" }}>
        Signed in as <strong>@{user.username}</strong>. All sales are paid in Pi only.
      </p>

      <div className="grid" style={{ marginBottom: 24 }}>
        <div className="panel">
          <h3>Released revenue</h3>
          <p className="price">π {revenue}</p>
          <small style={{ color: "var(--muted)" }}>Pi released to you after buyer confirmation</small>
        </div>
        <div className="panel">
          <h3>Held in escrow</h3>
          <p className="price">π {held}</p>
          <small style={{ color: "var(--muted)" }}>Waiting for buyer confirmation or 72h expiry</small>
        </div>
        <div className="panel">
          <h3>Your listings</h3>
          <p className="price">{myListings.length}</p>
          <small style={{ color: "var(--muted)" }}>{myOrders.length} orders as seller</small>
        </div>
      </div>

      <div className="detail">
        <div className="panel">
          <h2>{editingId ? "Edit listing" : "Create a listing"}</h2>
          {errors.length > 0 && (
            <ul className="error-list">
              {errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          )}
          {saved && <div className="notice ok">{saved}</div>}
          <form className="form" onSubmit={(e) => void handleSubmit(e)}>
            <div className="field">
              <label>Title</label>
              <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} required />
            </div>
            <div className="field">
              <label>Description (min 20 characters)</label>
              <textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} required />
            </div>
            <div className="form-row">
              <div className="field">
                <label>Category</label>
                <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as Category })}>
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Price (Pi)</label>
                <input type="number" min={0.0000001} step="any" value={draft.pricePi} onChange={(e) => setDraft({ ...draft, pricePi: e.target.value })} required />
              </div>
            </div>
            <div className="field">
              <label>What the buyer receives (deliverable)</label>
              <input value={draft.deliverable} onChange={(e) => setDraft({ ...draft, deliverable: e.target.value })} required />
            </div>
            <div className="field">
              <label>Tags (comma separated)</label>
              <input value={draft.tags} onChange={(e) => setDraft({ ...draft, tags: e.target.value })} placeholder="notion, freelance" />
            </div>
            <div>
              <button className="btn btn-primary" type="submit">
                {editingId ? <Pencil size={15} /> : <Plus size={15} />} {editingId ? "Save changes" : "Publish listing"}
              </button>
              {editingId && (
                <button type="button" className="btn btn-ghost" style={{ marginLeft: 8 }} onClick={() => { setEditingId(null); setDraft(EMPTY_DRAFT); }}>
                  Cancel edit
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="panel">
          <h3>My listings</h3>
          {myListings.length === 0 ? (
            <p style={{ color: "var(--muted)", fontSize: 14 }}>No listings yet — publish your first one.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Price</th>
                  <th>Sold</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {myListings.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <Link href={`/listing/${l.id}`}>{l.title}</Link>
                    </td>
                    <td>π {l.pricePi}</td>
                    <td>{l.sales}</td>
                    <td>
                      <button className="btn btn-sm" onClick={() => startEdit(l)}>
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
