export default function ProductLoading() {
  return (
    <div role="status" aria-label="Loading gift" className="container-page py-16">
      <div className="gift-detail motion-safe:animate-pulse" aria-hidden="true">
        <div className="aspect-[4/5] bg-blush-surface" />
        <div className="space-y-6">
          <div className="h-10 w-3/4 bg-blush-surface" />
          <div className="h-24 bg-blush-surface" />
          <div className="h-44 bg-blush-surface" />
        </div>
      </div>
    </div>
  );
}
