export interface BrandColorPreset {
  name: string;
  hex: string;
}

export const BRAND_COLOR_PRESETS: BrandColorPreset[] = [
  { name: 'Slate Indigo', hex: '#4F46E5' },
  { name: 'Ocean Blue', hex: '#0284C7' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Terracotta', hex: '#C2410C' },
  { name: 'Rose Editorial', hex: '#BE123C' },
  { name: 'Espresso', hex: '#78350F' },
  { name: 'Graphite', hex: '#18181B' },
  { name: 'Sky Neon', hex: '#38BDF8' },
];

export function normalizeHex(hex: string): string {
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return `#${cleaned
      .split('')
      .map((ch) => ch + ch)
      .join('')
      .toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return '#0F172A';
}

export function hexToRgbTuple(hex: string): [number, number, number] {
  const normalized = normalizeHex(hex).slice(1);
  const r = parseInt(normalized.slice(0, 2), 16);
  const g = parseInt(normalized.slice(2, 4), 16);
  const b = parseInt(normalized.slice(4, 6), 16);
  return [r, g, b];
}

export function hexToRgbString(hex: string): string {
  const [r, g, b] = hexToRgbTuple(hex);
  return `${r} ${g} ${b}`;
}

export function darkenHex(hex: string, amount = 0.14): string {
  const [r, g, b] = hexToRgbTuple(hex);
  const factor = Math.max(0, Math.min(1, 1 - amount));
  const dr = Math.round(r * factor);
  const dg = Math.round(g * factor);
  const db = Math.round(b * factor);
  return `#${[dr, dg, db].map((v) => v.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

export function getReadableForeground(hex: string): string {
  const [r, g, b] = hexToRgbTuple(hex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '9 9 11' : '255 255 255';
}

export function applyBrandColor(hex: string): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const normalized = normalizeHex(hex);
  const hoverHex = darkenHex(normalized, 0.15);

  root.style.setProperty('--brand-rgb', hexToRgbString(normalized));
  root.style.setProperty('--brand-hover-rgb', hexToRgbString(hoverHex));
  root.style.setProperty('--brand-fg-rgb', getReadableForeground(normalized));
}
