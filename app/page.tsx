"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import ListingCard from "@/components/ListingCard";
import { CATEGORIES, type Category, type Listing } from "@/lib/types";

type Sort = "popular" | "price-asc" | "price-desc" | "newest" | "rating";

export default function HomePage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [sort, setSort] = useState<Sort>("popular");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  useEffect(() => {
    const params = new URLSearchParams({
      query,
      category,
      sort,
      ...(minPrice ? { minPrice } : {}),
      ...(maxPrice ? { maxPrice } : {}),
    });
    setLoading(true);
    fetch(`/api/listings?${params}`)
      .then((r) => r.json())
      .then((d) => setListings(d.listings ?? []))
      .finally(() => setLoading(false));
  }, [query, category, sort, minPrice, maxPrice]);

  return (
    <>
      <section className="hero">
        <h1>
          Buy skills, templates &amp; assets — <span>pay only in Pi</span>
        </h1>
        <p>
          A marketplace for digital skills and assets inside the Pi ecosystem. Sign in with Pi,
          pay with Pi, and your payment stays in escrow until you confirm you received the goods.
        </p>
        <div className="hero-badges">
          <span className="badge">π Pi Auth only — no email / Google / Apple login</span>
          <span className="badge">π Pi payments only — no fiat, no other token</span>
          <span className="badge">Escrow protected · 72h buyer confirmation</span>
        </div>
      </section>

      <div className="filters">
        <input
          type="search"
          placeholder="Search templates, prompts, code…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value as Category | "all")}>
          <option value="all">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <input type="number" min={0} placeholder="Min π" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
        <input type="number" min={0} placeholder="Max π" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
          <option value="popular">Most popular</option>
          <option value="rating">Top rated</option>
          <option value="price-asc">Price: low → high</option>
          <option value="price-desc">Price: high → low</option>
          <option value="newest">Newest</option>
        </select>
        <Search size={16} />
      </div>

      {loading ? (
        <p className="empty">Loading marketplace…</p>
      ) : listings.length === 0 ? (
        <p className="empty">No listings match your filters.</p>
      ) : (
        <div className="grid">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      )}
    </>
  );
}
