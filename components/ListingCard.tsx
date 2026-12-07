import Link from "next/link";
import { Star } from "lucide-react";
import type { Listing } from "@/lib/types";
import { averageRating } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";

export function categoryLabel(id: string): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export default function ListingCard({ listing }: { listing: Listing }) {
  const rating = averageRating(listing);
  return (
    <Link href={`/listing/${listing.id}`} className="card">
      <div className="card-cat">{categoryLabel(listing.category)}</div>
      <h3>{listing.title}</h3>
      <p className="card-desc">{listing.description}</p>
      <div className="card-meta">
        <span>@{listing.sellerUsername}</span>
        <span className="rating">
          <Star size={13} fill="currentColor" />
          {rating > 0 ? rating.toFixed(1) : "New"} ({listing.ratingCount})
        </span>
        <span>{listing.sales} sold</span>
      </div>
      <div className="card-foot">
        <strong className="price">π {listing.pricePi}</strong>
        <span className="buy-hint">Buy with Pi →</span>
      </div>
    </Link>
  );
}
