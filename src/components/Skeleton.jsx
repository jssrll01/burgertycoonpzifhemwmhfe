export function Skel({ h = 16, w = '100%', r }) {
  return <span className="skel" style={{ height: h, width: w, borderRadius: r }} aria-hidden="true" />;
}

export function PageSkeleton() {
  return (
    <div className="page" aria-busy="true" aria-label="Loading">
      <Skel h={28} w="55%" />
      <Skel h={120} />
      <Skel h={180} />
      <Skel h={180} />
    </div>
  );
}
