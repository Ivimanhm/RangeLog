const overlays: Array<() => void> = [];
export function registerOverlayBack(close: () => void) {
  overlays.push(close);
  return () => {
    const i = overlays.indexOf(close);
    if (i !== -1) overlays.splice(i, 1);
  };
}
export function closeTopOverlay() {
  const close = overlays.at(-1);
  if (!close) return false;
  close();
  return true;
}
