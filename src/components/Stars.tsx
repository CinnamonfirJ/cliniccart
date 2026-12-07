export function Stars({ value }: { value: number }) {
  const full = Math.round(value);
  return (
    <span className="stars" aria-label={`${value} out of 5`}>
      {'★'.repeat(full)}
      <span style={{ color: '#d5dde2' }}>{'★'.repeat(5 - full)}</span>
    </span>
  );
}
