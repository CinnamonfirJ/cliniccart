export function Qty({ value, onChange, label = 'Quantity' }: { value: number; onChange(n: number): void; label?: string }) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <button type="button" aria-label="Decrease" onClick={() => onChange(Math.max(1, value - 1))}>
        −
      </button>
      <input aria-label={label} inputMode="numeric" value={value} onChange={(e) => onChange(Math.max(1, Math.min(5000, Number(e.target.value.replace(/\D/g, '')) || 1)))} />
      <button type="button" aria-label="Increase" onClick={() => onChange(Math.min(5000, value + 1))}>
        +
      </button>
    </div>
  );
}
