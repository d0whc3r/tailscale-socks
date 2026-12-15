import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.resolve(__dirname, '..');
const repoRoot = path.resolve(siteDir, '..');
const docsOutRoot = path.join(siteDir, 'src', 'content', 'docs');
const publicDir = path.join(siteDir, 'public');

const BASE = '/tailscale-socks';
const REPO_BLOB = 'https://github.com/d0whc3r/tailscale-socks/blob/main';

// Single source of truth: every doc page in the site is generated from the
// repo's own Markdown files, so GitHub, GoReleaser archives, and Pages never drift.
const PAGES = [
  {
    src: 'docs/proxies.md',
    dest: 'guides/proxies.md',
    description: 'SOCKS5, HTTP proxy and DNS front doors, and how names resolve over the tailnet.',
  },
  {
    src: 'docs/routing.md',
    dest: 'guides/routing.md',
    description: 'Exit nodes, subnet routers, local LAN access and tailnet DNS configuration.',
  },
  {
    src: 'docs/service.md',
    dest: 'guides/service.md',
    description: 'Run tailscale-socks in the background on macOS (launchd), Linux (systemd) and Windows (Task Scheduler).',
  },
  {
    src: 'docs/state.md',
    dest: 'guides/state.md',
    description: 'How the tailnet login, state directory and auth keys work.',
  },
  {
    src: 'docs/flags.md',
    dest: 'reference/flags.md',
    description: 'Every CLI flag, one-letter alias and environment variable explained.',
  },
  {
    src: 'docs/configuration.md',
    dest: 'reference/configuration.md',
    description: 'Configuration precedence, .env files, in-place upgrades and tailscale-socks config.',
  },
  {
    src: 'docs/troubleshooting.md',
    dest: 'reference/troubleshooting.md',
    description: 'Common startup, DNS, proxy and tailnet errors with exact fixes.',
  },
  {
    src: 'docs/architecture.md',
    dest: 'reference/architecture.md',
    description: 'Package layout, interfaces and key design decisions behind tailscale-socks.',
  },
  {
    src: 'SECURITY.md',
    dest: 'project/security.md',
    description: 'Threat model, security boundaries and private vulnerability reporting.',
  },
  {
    src: 'CONTRIBUTING.md',
    dest: 'project/contributing.md',
    description: 'Building, testing, style conventions, CI and automated releases.',
  },
];

// Map repo-relative source path -> Starlight URL path.
const ROUTE_MAP = new Map(
  PAGES.map((p) => [p.src, `${BASE}/${p.dest.replace(/\.md$/, '')}/`])
);
ROUTE_MAP.set('README.md', `${BASE}/`);
ROUTE_MAP.set('docs/README.md', `${BASE}/`);

function rewriteLinks(content, srcRel) {
  const srcDir = path.posix.dirname(srcRel);
  return content.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, label, rawHref) => {
    if (
      rawHref.startsWith('http://') ||
      rawHref.startsWith('https://') ||
      rawHref.startsWith('mailto:') ||
      rawHref.startsWith('#')
    ) {
      return match;
    }

    const [hrefPath, hash] = rawHref.split('#');
    const resolved = path.posix.normalize(path.posix.join(srcDir, hrefPath));
    const fragment = hash ? `#${hash}` : '';

    if (resolved === 'README.md' && hash === 'parameters') {
      return `[${label}](${BASE}/reference/flags/)`;
    }
    if (ROUTE_MAP.has(resolved)) {
      return `[${label}](${ROUTE_MAP.get(resolved)}${fragment})`;
    }
    return `[${label}](${REPO_BLOB}/${resolved}${fragment})`;
  });
}

function escapeYaml(str) {
  return JSON.stringify(str);
}

for (const page of PAGES) {
  const srcPath = path.join(repoRoot, page.src);
  const raw = fs.readFileSync(srcPath, 'utf8');

  const lines = raw.split('\n');
  let title = path.basename(page.src, '.md');
  let bodyStart = 0;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^#\s+(.+)$/);
    if (m) {
      title = m[1].trim();
      bodyStart = i + 1;
      break;
    }
  }

  const body = rewriteLinks(lines.slice(bodyStart).join('\n').trimStart(), page.src);
  const frontmatter = [
    '---',
    `title: ${escapeYaml(title)}`,
    `description: ${escapeYaml(page.description)}`,
    '---',
    '',
  ].join('\n');

  const destPath = path.join(docsOutRoot, page.dest);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, frontmatter + body, 'utf8');
}

fs.mkdirSync(publicDir, { recursive: true });
fs.copyFileSync(
  path.join(repoRoot, 'contrib', 'install.sh'),
  path.join(publicDir, 'install.sh')
);

console.log(`synced ${PAGES.length} doc pages and contrib/install.sh`);
