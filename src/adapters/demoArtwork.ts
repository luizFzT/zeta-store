interface ArtworkOptions {
  label: string;
  sublabel?: string;
  bg: string;
  accent: string;
  shape?: 'lamp' | 'mug' | 'notebook' | 'shirt' | 'sneakers' | 'bag' | 'coffee' | 'cake' | 'phone' | 'headphones' | 'watch' | 'box';
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderShape(shape: ArtworkOptions['shape'], accent: string): string {
  switch (shape) {
    case 'lamp':
      return `<path d="M210 155h80l24 72H186l24-72z" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-width="5" stroke-linejoin="round"/><line x1="250" y1="227" x2="250" y2="305" stroke="${accent}" stroke-width="6" stroke-linecap="round"/><rect x="214" y="305" width="72" height="14" rx="7" fill="${accent}"/>`;
    case 'mug':
      return `<rect x="190" y="175" width="102" height="118" rx="16" fill="${accent}" fill-opacity="0.2" stroke="${accent}" stroke-width="5"/><path d="M292 198h22c15 0 24 11 24 26s-9 26-24 26h-22" fill="none" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>`;
    case 'notebook':
      return `<rect x="182" y="150" width="136" height="168" rx="14" fill="${accent}" fill-opacity="0.18" stroke="${accent}" stroke-width="5"/><line x1="210" y1="150" x2="210" y2="318" stroke="${accent}" stroke-width="4"/><line x1="230" y1="196" x2="292" y2="196" stroke="${accent}" stroke-width="5" stroke-linecap="round"/><line x1="230" y1="222" x2="280" y2="222" stroke="${accent}" stroke-width="4" stroke-linecap="round" opacity="0.65"/>`;
    case 'shirt':
      return `<path d="M180 175l36-25h68l36 25-24 40-18-10v115H222V205l-18 10-24-40z" fill="${accent}" fill-opacity="0.2" stroke="${accent}" stroke-width="5" stroke-linejoin="round"/>`;
    case 'sneakers':
      return `<path d="M168 262c12-40 44-70 76-70 18 0 28 24 54 32l44 14c12 4 18 16 14 28l-4 14H168v-18z" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-width="5" stroke-linejoin="round"/><line x1="168" y1="286" x2="352" y2="286" stroke="${accent}" stroke-width="6" stroke-linecap="round"/>`;
    case 'bag':
      return `<path d="M198 188c0-28 23-48 52-48s52 20 52 48" fill="none" stroke="${accent}" stroke-width="5" stroke-linecap="round"/><rect x="176" y="188" width="148" height="128" rx="16" fill="${accent}" fill-opacity="0.2" stroke="${accent}" stroke-width="5"/>`;
    case 'coffee':
      return `<rect x="192" y="160" width="116" height="155" rx="18" fill="${accent}" fill-opacity="0.2" stroke="${accent}" stroke-width="5"/><circle cx="250" cy="238" r="28" fill="${accent}" fill-opacity="0.28" stroke="${accent}" stroke-width="4"/>`;
    case 'cake':
      return `<rect x="172" y="218" width="156" height="80" rx="12" fill="${accent}" fill-opacity="0.2" stroke="${accent}" stroke-width="5"/><path d="M172 238c18 12 36 12 52 0 18 12 34 12 52 0 18 12 34 12 52 0" fill="none" stroke="${accent}" stroke-width="5" stroke-linecap="round"/><circle cx="250" cy="186" r="14" fill="${accent}"/>`;
    case 'phone':
      return `<rect x="200" y="142" width="100" height="184" rx="18" fill="${accent}" fill-opacity="0.18" stroke="${accent}" stroke-width="5"/><line x1="234" y1="158" x2="266" y2="158" stroke="${accent}" stroke-width="4" stroke-linecap="round"/><circle cx="250" cy="304" r="6" fill="${accent}"/>`;
    case 'headphones':
      return `<path d="M178 242c0-42 32-76 72-76s72 34 72 76" fill="none" stroke="${accent}" stroke-width="6" stroke-linecap="round"/><rect x="166" y="232" width="26" height="62" rx="13" fill="${accent}" fill-opacity="0.25" stroke="${accent}" stroke-width="5"/><rect x="308" y="232" width="26" height="62" rx="13" fill="${accent}" fill-opacity="0.25" stroke="${accent}" stroke-width="5"/>`;
    case 'watch':
      return `<rect x="224" y="138" width="52" height="36" rx="8" fill="${accent}" fill-opacity="0.25" stroke="${accent}" stroke-width="4"/><rect x="224" y="294" width="52" height="36" rx="8" fill="${accent}" fill-opacity="0.25" stroke="${accent}" stroke-width="4"/><rect x="200" y="172" width="100" height="124" rx="26" fill="${accent}" fill-opacity="0.2" stroke="${accent}" stroke-width="5"/><path d="M250 205v32l20 12" fill="none" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>`;
    default:
      return `<rect x="182" y="166" width="136" height="136" rx="22" fill="${accent}" fill-opacity="0.2" stroke="${accent}" stroke-width="5"/><path d="M182 214h136M250 166v136" stroke="${accent}" stroke-width="4" opacity="0.55"/>`;
  }
}

export function createProductArtwork({
  label,
  sublabel = '',
  bg,
  accent,
  shape = 'box',
}: ArtworkOptions): string {
  const safeLabel = escapeXml(label.slice(0, 26));
  const safeSub = escapeXml(sublabel.slice(0, 32));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500">
  <defs>
    <radialGradient id="g" cx="50%" cy="40%" r="65%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="${bg}" stop-opacity="1"/>
    </radialGradient>
  </defs>
  <rect width="500" height="500" fill="${bg}"/>
  <rect width="500" height="500" fill="url(#g)"/>
  <circle cx="250" cy="230" r="145" fill="${accent}" fill-opacity="0.08"/>
  ${renderShape(shape, accent)}
  <text x="250" y="395" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="700" fill="${accent}">${safeLabel}</text>
  ${safeSub ? `<text x="250" y="426" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="500" fill="${accent}" fill-opacity="0.72">${safeSub}</text>` : ''}
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
