export default function Rating({ value, count }) {
  if (!value) return null;
  const label = `Rated ${value} out of 5${count ? `, ${count} reviews` : ''}`;
  return (
    <span className="rating" aria-label={label}>
      <span aria-hidden="true">★ {Number(value).toFixed(1)}</span>
      {count ? <span className="muted" aria-hidden="true"> ({count})</span> : null}
    </span>
  );
}
