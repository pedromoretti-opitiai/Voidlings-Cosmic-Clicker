/**
 * Formata números grandes de forma compacta.
 *  1234 -> "1.2K"
 *  1_500_000 -> "1.50M"
 */
export function formatNumber(n: number): string {
  if (!isFinite(n)) return '∞';
  const abs = Math.abs(n);
  if (abs < 1000) return abs < 10 ? n.toFixed(1).replace(/\.0$/, '') : Math.floor(n).toString();
  const units = ['K', 'M', 'B', 'T', 'aa', 'ab', 'ac', 'ad'];
  let u = -1;
  let v = n;
  while (Math.abs(v) >= 1000 && u < units.length - 1) {
    v /= 1000;
    u++;
  }
  return v.toFixed(2) + units[u];
}
