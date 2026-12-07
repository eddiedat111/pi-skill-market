"use client";

import { use, useEffect, useState } from "react";
import { Star, ShieldCheck, ShoppingBag } from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { buyWithPi } from "@/lib/pi";
import { averageRating, type Listing, type Review } from "@/lib/types";
import { categoryLabel } from "@/components/ListingCard";

export default function ListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user, login } = useAuth();
  const [listing, setListing] = useState<Listing | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    fetch(`/api/listings/${id}`)
      .then((r) => r.json())
      .then((d) => {
        setListing(d.listing ?? null);
        setReviews(d.reviews ?? []);
      })
      .finally(() => setLoading(false));
  }, [id]);

  async function handleBuy() {
    if (!user || !listing) return;
    setBuying(true);
    setMessage(null);
    try {
      const { orderId } = await buyWithPi({
        listingId: listing.id,
        amountPi: listing.pricePi,
        memo: `Skill Market: ${listing.title}`,
        buyer: user,
      });
      setMessage({
        kind: "ok",
        text: `Payment complete! ${listing.pricePi} Pi is held in escrow (order ${orderId}). Confirm delivery in My Library to release it to the seller.`,
      });
    } catch (e) {
      setMessage({ kind: "err", text: `Purchase failed: ${(e as Error).message}` });
    } finally {
      setBuying(false);
    }
  }

  if (loading) return <p className="empty">Loading…</p>;
  if (!listing) return <p className="empty">Listing not found.</p>;

  const rating = averageRating(listing);
  const isOwn = user?.uid === listing.sellerUid;

  return (
    <div className="detail">
      <div>
        <span className="card-cat">{categoryLabel(listing.category)}</span>
        <h1>{listing.title}</h1>
        <p className="desc">{listing.description}</p>
        <div className="tag-row">
          {listing.tags.map((t) => (
            <span key={t} className="tag">#{t}</span>
          ))}
        </div>

        <div className="panel" style={{ marginTop: 24 }}>
          <h3>Reviews ({reviews.length})</h3>
          {reviews.length === 0 ? (
            <p style={{ color: "var(--muted)", fontSize: 14 }}>No reviews yet — be the first buyer.</p>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="review">
                <span className="rating">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={13} fill={i < r.rating ? "currentColor" : "none"} />
                  ))}
                </span>{" "}
                <small>@{r.reviewerUsername}</small>
                <p>{r.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>

      <aside className="panel">
        <div className="kv">
          <span>Price</span>
          <strong className="price">π {listing.pricePi}</strong>
        </div>
        <div className="kv">
          <span>Seller</span>
          <span>@{listing.sellerUsername}</span>
        </div>
        <div className="kv">
          <span>Rating</span>
          <span className="rating">
            <Star size={14} fill="currentColor" /> {rating > 0 ? rating.toFixed(1) : "New"} ({listing.ratingCount})
          </span>
        </div>
        <div className="kv">
          <span>Sold</span>
          <span>{listing.sales}</span>
        </div>
        <div className="kv">
          <span>You receive</span>
          <span style={{ textAlign: "right", maxWidth: "60%" }}>{listing.deliverable}</span>
        </div>

        <div className="notice info">
          <ShieldCheck size={15} style={{ verticalAlign: "-2px" }} /> Escrow protected: your Pi is
          held until you confirm delivery — or auto-released after 72h.
        </div>

        {message && <div className={`notice ${message.kind === "ok" ? "ok" : "err"}`}>{message.text}</div>}

        {!user ? (
          <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }} onClick={() => void login()}>
            Sign in with Pi to buy
          </button>
        ) : isOwn ? (
          <p style={{ color: "var(--muted)", fontSize: 14 }}>This is your own listing. Manage it from the Sell dashboard.</p>
        ) : (
          <button
            className="btn btn-primary"
            style={{ width: "100%", justifyContent: "center" }}
            onClick={() => void handleBuy()}
            disabled={buying}
          >
            <ShoppingBag size={16} /> {buying ? "Processing Pi payment…" : `Buy now — π ${listing.pricePi}`}
          </button>
        )}
        {user?.devMode && (
          <div className="notice">
            DEV MODE: no real Pi is moved. In Pi Browser this button opens the real Pi wallet
            (Pi.createPayment) and the server approves/completes via the Platform API.
          </div>
        )}
      </aside>
    </div>
  );
}
