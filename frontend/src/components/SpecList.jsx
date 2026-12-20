/** Label/value list. `items` is an array of [label, value] pairs; empty values are skipped. */
export default function SpecList({ items }) {
  const rows = items.filter(([, value]) => value !== null && value !== undefined && value !== '');
  if (rows.length === 0) return null;

  return (
    <dl className="specs">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{String(value)}</dd>
        </div>
      ))}
    </dl>
  );
}
