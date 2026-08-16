export function Progress({ value }: { value: number }) {
  const pct = Math.min(100, Math.max(0, value));
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-pink-100">
      <div
        className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-500"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
