// Traces a mascot PNG into a layered SVG using potrace:
// layer 1 = silhouette (from alpha mask, fur color), layer 2 = dark facial features.
// Usage: node scripts/trace-mascot.cjs input.png output.svg
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const sharp = require('sharp');

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error('Usage: node scripts/trace-mascot.cjs input.png output.svg');
  process.exit(1);
}

function writePgm(file, width, height, pixels) {
  const lines = [];
  for (let y = 0; y < height; y++) {
    lines.push(pixels.slice(y * width, (y + 1) * width).join(' '));
  }
  fs.writeFileSync(file, `P2\n${width} ${height}\n255\n${lines.join('\n')}\n`);
}

function runPotrace(pgmFile, svgFile) {
  execFileSync('potrace', ['--svg', '--turdsize=6', '-o', svgFile, pgmFile]);
  return fs.readFileSync(svgFile, 'utf8');
}

// potrace wraps paths in <g transform="translate(...) scale(0.1,-0.1)">; keep it.
function extractLayer(svg, fill) {
  const g = svg.match(/<g transform="([^"]+)"[\s\S]*?>([\s\S]*?)<\/g>/);
  if (!g) throw new Error('No <g> group found in potrace output');
  const paths = [...g[2].matchAll(/<path[^>]*\sd="([^"]+)"/g)].map(
    (m) => `    <path d="${m[1]}" />`,
  );
  return `  <g transform="${g[1]}" fill="${fill}" stroke="none" fill-rule="evenodd">\n${paths.join('\n')}\n  </g>`;
}

(async () => {
  const { info, data } = await sharp(input)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, channels } = info;
  const height = data.length / (width * channels);

  const sil = new Array(width * height);
  const feat = new Array(width * height);
  let lr = 0, lg = 0, lb = 0, ln = 0, dr = 0, dg = 0, db = 0, dn = 0;

  for (let p = 0; p < width * height; p++) {
    const i = p * channels;
    const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
    const lum = a < 128 ? 0 : 0.299 * r + 0.587 * g + 0.114 * b;
    sil[p] = a >= 128 ? 0 : 255;
    feat[p] = a >= 128 && lum < 110 ? 0 : 255;
    if (a >= 128) {
      if (lum < 110) { dr += r; dg += g; db += b; dn++; }
      else if (lum > 150) { lr += r; lg += g; lb += b; ln++; }
    }
  }

  const hex = (n) => n.toString(16).padStart(2, '0');
  const furColor = '#' + hex(Math.round(lr / ln)) + hex(Math.round(lg / ln)) + hex(Math.round(lb / ln));
  const featColor = dn ? '#' + hex(Math.round(dr / dn)) + hex(Math.round(dg / dn)) + hex(Math.round(db / dn)) : '#262626';

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'potrace-'));
  const silPgm = path.join(tmp, 'silhouette.pgm');
  const featPgm = path.join(tmp, 'features.pgm');
  writePgm(silPgm, width, height, sil);
  writePgm(featPgm, width, height, feat);

  const silSvg = runPotrace(silPgm, path.join(tmp, 'silhouette.svg'));
  const featSvg = runPotrace(featPgm, path.join(tmp, 'features.svg'));

  // potrace viewBox looks like "0 0 500.000000 500.000000" (1px mapped to 1pt).
  const vbMatch = silSvg.match(/viewBox="([^"]+)"/);
  const [minX, minY, vbW, vbH] = vbMatch[1].split(/\s+/).map(Number);
  const title = path.basename(input, path.extname(input));

  const out = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${vbW} ${vbH}" width="${vbW}" height="${vbH}" role="img">`,
    `  <title>${title} (mascotte vectorisée)</title>`,
    extractLayer(silSvg, furColor),
    dn ? extractLayer(featSvg, featColor) : '',
    '</svg>',
    '',
  ].filter(Boolean).join('\n');

  fs.writeFileSync(output, out);
  console.log(`Wrote ${output} (fur=${furColor} features=${featColor} size=${vbW}x${vbH})`);
})();
