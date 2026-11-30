const PATTERN = '1101011001110101101001101011010110010111'.split('');

export function SlotPreview() {
  return (
    <div className="slot_preview" aria-hidden="true">
      {PATTERN.map((value, index) => (
        <span key={index} className="slot_preview_cell" data-on={value === '1'} style={{ animationDelay: `${(index % 9) * 0.45}s` }} />
      ))}
    </div>
  );
}
