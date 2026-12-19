/* Retones family and archetype colours for the Site night theme (light enough to read on near-black). Load after model.js. */
(function () {
  const L = 70, S = 64;
  const hsl = hex => {
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    if (!d) return [0, 0, l * 100];
    const s = d / (1 - Math.abs(2 * l - 1));
    const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [Math.round((h * 60 + 360) % 360), s * 100, l * 100];
  };
  const tone = hex => { const [h, s, l] = hsl(hex); return `hsl(${h}, ${Math.round(l > 85 ? 18 : Math.min(s, S))}%, ${L}%)`; };
  FAMILIES.forEach(f => { f.color = tone(f.color); });
  ARCHETYPES.forEach(a => { a.c = tone(a.c); });
})();
