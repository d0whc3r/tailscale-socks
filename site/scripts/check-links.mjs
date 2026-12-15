import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');
const BASE = '/tailscale-socks';

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtml(full, out);
    } else if (entry.name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

function targetExists(hrefPath) {
  let rel = hrefPath;
  if (rel === BASE || rel === `${BASE}/`) {
    rel = '/';
  } else if (rel.startsWith(`${BASE}/`)) {
    rel = rel.slice(BASE.length);
  }
  const clean = rel.replace(/^\/+/, '');
  if (clean === '') {
    return fs.existsSync(path.join(distDir, 'index.html'));
  }
  const direct = path.join(distDir, clean);
  if (fs.existsSync(direct) && fs.statSync(direct).isFile()) {
    return true;
  }
  return fs.existsSync(path.join(distDir, clean, 'index.html'));
}

const files = walkHtml(distDir);
const broken = [];
let checked = 0;

for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  for (const match of html.matchAll(/href="([^"]+)"/g)) {
    const raw = match[1];
    if (
      raw.startsWith('http://') ||
      raw.startsWith('https://') ||
      raw.startsWith('mailto:') ||
      raw.startsWith('#') ||
      raw.startsWith('javascript:')
    ) {
      continue;
    }
    const [hrefPath] = raw.split('#');
    if (!hrefPath || !hrefPath.startsWith(BASE)) {
      continue;
    }
    checked++;
    if (!targetExists(hrefPath)) {
      broken.push(`${path.relative(distDir, file)} -> ${raw}`);
    }
  }
}

if (broken.length > 0) {
  console.error('broken internal links:');
  for (const b of broken) console.error(`  ${b}`);
  process.exit(1);
}

console.log(`ok: checked ${checked} internal links across ${files.length} pages`);
