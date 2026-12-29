"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { ProductCard } from "@/components/product-card";
import type { Product } from "@/lib/catalogue";

function getUrlCategory(): string {
  return new URLSearchParams(window.location.search).get("category") ?? "";
}

function getEmptyUrlCategory(): string {
  return "";
}

function subscribeHistory(onStoreChange: () => void): () => void {
  window.addEventListener("popstate", onStoreChange);
  return () => window.removeEventListener("popstate", onStoreChange);
}

type Sort = "featured" | "price-asc" | "price-desc" | "name";

export function Catalogue({
  products,
  categories,
}: {
  products: Product[];
  categories: string[];
}) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("featured");

  // Category deep links such as /automotive?category=Braking, read from the
  // browser URL store so hydration stays consistent without an effect.
  const urlCategory = useSyncExternalStore(
    subscribeHistory,
    getUrlCategory,
    getEmptyUrlCategory,
  );
  const deepLinkCategory =
    urlCategory && categories.includes(urlCategory) ? urlCategory : "All";
  const category = selectedCategory ?? deepLinkCategory;

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const result = products.filter((product) => {
      const categoryOk = category === "All" || product.category === category;
      const haystack =
        `${product.name} ${product.category} ${product.blurb}`.toLowerCase();
      return categoryOk && (!q || haystack.includes(q));
    });

    if (sort === "price-asc") result.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") result.sort((a, b) => b.price - a.price);
    if (sort === "name") result.sort((a, b) => a.name.localeCompare(b.name));

    return result;
  }, [products, query, category, sort]);

  const count = `${String(list.length).padStart(2, "0")} ${
    list.length === 1 ? "part" : "parts"
  }`;

  function clearFilters() {
    setQuery("");
    setSelectedCategory("All");
    setSort("featured");
  }

  return (
    <>
      <div className="catalog-bar">
        <div className="shell catalog-inner">
          <div className="search-box">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M16.5 16.5L21 21" />
            </svg>
            <label className="visually-hidden" htmlFor="catalogSearch">
              Search parts
            </label>
            <input
              id="catalogSearch"
              type="search"
              placeholder="Search parts, categories…"
              autoComplete="off"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          <div className="cat-chips" aria-label="Filter by category">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`chip${cat === category ? " is-active" : ""}`}
                aria-pressed={cat === category}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="catalog-sort">
            <label className="visually-hidden" htmlFor="catalogSort">
              Sort parts
            </label>
            <select
              id="catalogSort"
              value={sort}
              onChange={(event) => setSort(event.target.value as Sort)}
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="name">Name: A–Z</option>
            </select>
          </div>

          <div className="catalog-count">{count}</div>
        </div>
      </div>

      <section className="section section--tight" aria-labelledby="catalogHeading">
        <div className="shell">
          {/* Keeps the outline h1 → h2 → h3; the count in the bar carries it visually. */}
          <h2 id="catalogHeading" className="visually-hidden">
            Parts catalogue
          </h2>
          <div className="product-grid" aria-live="polite">
            {list.length ? (
              list.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  reveal={false}
                />
              ))
            ) : (
              <div className="catalog-empty">
                <h3>No parts match that search.</h3>
                <p>
                  Try a different keyword, or ask us directly — we source parts we do
                  not stock.
                </p>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
          <p className="form-note mt-4">
            Prices are shown in Rwandan francs and may change with supply.
            Availability is confirmed by our team before payment.
          </p>
        </div>
      </section>
    </>
  );
}
