export default function SkeletonLoader() {
  return (
    <section className="loading-state" aria-label="Loading weather forecast" aria-busy="true">
      <div className="skeleton skeleton-hero" />
      <div className="skeleton-title"><span className="skeleton skeleton-line" /><span className="skeleton skeleton-line short" /></div>
      <div className="skeleton-grid">{Array.from({ length: 6 }, (_, index) => <div className="skeleton skeleton-detail" key={index} />)}</div>
      <div className="skeleton skeleton-hourly" />
      <div className="skeleton skeleton-daily" />
    </section>
  );
}
