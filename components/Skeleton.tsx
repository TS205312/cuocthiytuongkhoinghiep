"use client";

export function Skeleton({ className = "", style }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`skeleton ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
}

export function PlaceCardSkeleton() {
  return (
    <article className="place-card skeleton-card">
      <div className="skeleton place-image" />
      <div className="skeleton place-info">
        <div style={{ width: "70%", height: 16 }} />
        <div style={{ width: "50%", height: 12, marginTop: 8 }} />
        <div style={{ width: "40%", height: 12, marginTop: 8 }} />
      </div>
    </article>
  );
}

export function ListCardSkeleton() {
  return (
    <article className="list-card skeleton-card">
      <div className="skeleton" style={{ width: 114, height: 122, borderRadius: 13 }} />
      <div className="skeleton" style={{ flex: 1 }}>
        <div style={{ width: "60%", height: 16 }} />
        <div style={{ width: "80%", height: 12, marginTop: 8 }} />
        <div style={{ width: "50%", height: 12, marginTop: 8 }} />
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <article className="product-card skeleton-card">
      <div className="skeleton product-image" />
      <div className="skeleton product-info">
        <div style={{ width: "65%", height: 16 }} />
        <div style={{ width: "45%", height: 14, marginTop: 8 }} />
      </div>
    </article>
  );
}

export function EventCardSkeleton() {
  return (
    <article className="event-card skeleton-card">
      <div className="skeleton" style={{ width: 115, height: 139, borderRadius: 13 }} />
      <div className="skeleton" style={{ flex: 1 }}>
        <div style={{ width: "70%", height: 16 }} />
        <div style={{ width: "60%", height: 12, marginTop: 8 }} />
        <div style={{ width: "80%", height: 12, marginTop: 8 }} />
      </div>
    </article>
  );
}

export function CategoryGridSkeleton() {
  return (
    <div className="category-grid">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="skeleton category-card" />
      ))}
    </div>
  );
}

export function MapSkeleton() {
  return <div className="skeleton map-box" />;
}

export function HeroSkeleton() {
  return (
    <section className="hero skeleton-hero">
      <div className="skeleton hero-content">
        <div style={{ width: "30%", height: 12 }} />
        <div style={{ width: "80%", height: 36, marginTop: 10 }} />
        <div style={{ width: "60%", height: 16, marginTop: 9 }} />
        <div className="skeleton pill-row" style={{ marginTop: 15 }} />
      </div>
    </section>
  );
}