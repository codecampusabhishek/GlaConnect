/**
 * Generates crisp, zero-network-dependency SVG data URIs for campus avatars,
 * Instagram-style posts, story cards, reels, and GLA University event posters.
 */

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function createAvatarSvg(initials, bg1, bg2, emoji = '') {
  const safeInitials = escapeXml(initials.slice(0, 2).toUpperCase());
  const safeEmoji = escapeXml(emoji);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
      </defs>
      <rect width="160" height="160" rx="80" fill="url(#g)"/>
      <circle cx="126" cy="34" r="28" fill="rgba(255,255,255,0.12)"/>
      <circle cx="32" cy="130" r="22" fill="rgba(255,255,255,0.1)"/>
      <text x="80" y="${safeEmoji ? '90' : '94'}" text-anchor="middle" fill="#ffffff" font-family="Inter, system-ui, sans-serif" font-weight="800" font-size="${safeEmoji ? '50' : '54'}">${safeEmoji || safeInitials}</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function createSceneSvg({
  title,
  subtitle,
  tag,
  c1,
  c2,
  c3,
  motif = 'campus',
  aspect = 'square',
}) {
  const width = 900;
  const height = aspect === 'portrait' ? 1200 : aspect === 'wide' ? 600 : 900;
  const safeTitle = escapeXml(title);
  const safeSub = escapeXml(subtitle);
  const safeTag = escapeXml(tag);

  let motifShape = '';
  if (motif === 'stage') {
    motifShape = `
      <polygon points="120,${height - 80} 450,140 780,${height - 80}" fill="rgba(255,255,255,0.08)"/>
      <polygon points="240,${height - 80} 450,140 660,${height - 80}" fill="rgba(255,255,255,0.07)"/>
      <circle cx="450" cy="160" r="65" fill="rgba(255,255,255,0.22)"/>
      <rect x="90" y="${height - 150}" width="720" height="24" rx="12" fill="rgba(255,255,255,0.22)"/>
    `;
  } else if (motif === 'code') {
    motifShape = `
      <rect x="95" y="130" width="710" height="${height - 320}" rx="28" fill="rgba(10,14,26,0.58)" stroke="rgba(255,255,255,0.18)" stroke-width="2"/>
      <circle cx="140" cy="172" r="9" fill="#ff5f56"/>
      <circle cx="170" cy="172" r="9" fill="#ffbd2e"/>
      <circle cx="200" cy="172" r="9" fill="#27c93f"/>
      <rect x="140" y="220" width="280" height="16" rx="8" fill="rgba(96,165,250,0.75)"/>
      <rect x="140" y="256" width="440" height="16" rx="8" fill="rgba(167,139,250,0.6)"/>
      <rect x="180" y="292" width="350" height="16" rx="8" fill="rgba(52,211,153,0.65)"/>
      <rect x="180" y="328" width="240" height="16" rx="8" fill="rgba(251,191,36,0.65)"/>
      <rect x="140" y="364" width="390" height="16" rx="8" fill="rgba(255,255,255,0.3)"/>
    `;
  } else if (motif === 'sports') {
    motifShape = `
      <circle cx="450" cy="${height / 2 - 40}" r="185" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="6"/>
      <circle cx="450" cy="${height / 2 - 40}" r="85" fill="rgba(255,255,255,0.12)"/>
      <line x1="80" y1="${height / 2 - 40}" x2="820" y2="${height / 2 - 40}" stroke="rgba(255,255,255,0.15)" stroke-width="4"/>
    `;
  } else {
    motifShape = `
      <rect x="130" y="240" width="140" height="${height - 390}" rx="12" fill="rgba(255,255,255,0.12)"/>
      <rect x="295" y="170" width="310" height="${height - 320}" rx="16" fill="rgba(255,255,255,0.16)"/>
      <rect x="630" y="260" width="140" height="${height - 410}" rx="12" fill="rgba(255,255,255,0.12)"/>
      <circle cx="710" cy="145" r="56" fill="rgba(255,255,255,0.22)"/>
    `;
  }

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="52%" stop-color="${c2}"/>
          <stop offset="100%" stop-color="${c3}"/>
        </linearGradient>
        <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="40%" stop-color="rgba(0,0,0,0)"/>
          <stop offset="100%" stop-color="rgba(0,0,0,0.72)"/>
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#bg)"/>
      ${motifShape}
      <rect width="${width}" height="${height}" fill="url(#fade)"/>
      <rect x="54" y="54" width="${Math.max(180, safeTag.length * 14 + 44)}" height="44" rx="22" fill="rgba(0,0,0,0.42)" stroke="rgba(255,255,255,0.25)"/>
      <text x="76" y="82" fill="#ffffff" font-family="Inter, system-ui, sans-serif" font-weight="700" font-size="20">${safeTag}</text>
      <text x="56" y="${height - 108}" fill="#ffffff" font-family="Inter, system-ui, sans-serif" font-weight="800" font-size="44">${safeTitle}</text>
      <text x="56" y="${height - 62}" fill="rgba(255,255,255,0.88)" font-family="Inter, system-ui, sans-serif" font-weight="500" font-size="25">${safeSub}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
