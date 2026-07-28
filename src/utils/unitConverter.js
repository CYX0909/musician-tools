export function pxToCm(px) {
  return px / 37.8;
}

export function cmToPt(cm) {
  return cm * 28.35;
}

export function clampRowHeight(height) {
  return Math.min(5, Math.max(0.3, height));
}
