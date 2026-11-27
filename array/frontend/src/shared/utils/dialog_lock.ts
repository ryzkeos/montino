let open_count = 0;

export function lock_background(): void {
  open_count += 1;
  if (open_count === 1) document.getElementById('root')?.setAttribute('inert', '');
}

export function unlock_background(): void {
  open_count = Math.max(0, open_count - 1);
  if (open_count === 0) document.getElementById('root')?.removeAttribute('inert');
}
