export default function StatCards({ items, highlight }) {
  return (
    <div className="stats">
      {items.map(([label, value], i) => (
        <div className={`stat ${i === highlight ? "mark" : ""}`} key={label}>
          <small>{label}</small>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  );
}
