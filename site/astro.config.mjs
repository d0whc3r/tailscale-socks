import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

const SITE_URL = 'https://d0whc3r.github.io/tailscale-socks';
const OG_IMAGE = `${SITE_URL}/og.png`;
const OG_ALT = 'tailscale-socks: Tailnet access from any local app via SOCKS5, HTTP and DNS on loopback.';

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'tailscale-socks',
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'macOS, Linux, Windows',
  description:
    'Userspace Tailscale node (tsnet) exposing local SOCKS5, HTTP proxy and DNS listeners on loopback without installing tailscaled or requiring root privileges.',
  url: `${SITE_URL}/`,
  downloadUrl: `${SITE_URL}/install.sh`,
  codeRepository: 'https://github.com/d0whc3r/tailscale-socks',
  license: 'https://opensource.org/licenses/MIT',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
};

export default defineConfig({
  site: 'https://d0whc3r.github.io',
  base: '/tailscale-socks',
  integrations: [
    starlight({
      title: 'tailscale-socks',
      description: 'Reach your tailnet from any local app, without installing Tailscale on the machine.',
      logo: {
        src: './src/assets/logo.svg',
        alt: 'tailscale-socks',
      },
      favicon: '/favicon.svg',
      components: {
        PageTitle: './src/components/PageTitle.astro',
      },
      head: [
        {
          tag: 'link',
          attrs: {
            rel: 'preconnect',
            href: 'https://fonts.googleapis.com',
          },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'preconnect',
            href: 'https://fonts.gstatic.com',
            crossorigin: true,
          },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: 'https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@500;600&family=IBM+Plex+Sans:wght@400;500&family=JetBrains+Mono:wght@400;500&display=swap',
          },
        },
        {
          tag: 'meta',
          attrs: {
            name: 'author',
            content: 'd0whc3r',
          },
        },
        {
          tag: 'meta',
          attrs: {
            name: 'theme-color',
            media: '(prefers-color-scheme: light)',
            content: '#f8fafc',
          },
        },
        {
          tag: 'meta',
          attrs: {
            name: 'theme-color',
            media: '(prefers-color-scheme: dark)',
            content: '#111622',
          },
        },
        {
          tag: 'meta',
          attrs: {
            property: 'og:image',
            content: OG_IMAGE,
          },
        },
        {
          tag: 'meta',
          attrs: {
            property: 'og:image:width',
            content: '1200',
          },
        },
        {
          tag: 'meta',
          attrs: {
            property: 'og:image:height',
            content: '630',
          },
        },
        {
          tag: 'meta',
          attrs: {
            property: 'og:image:alt',
            content: OG_ALT,
          },
        },
        {
          tag: 'meta',
          attrs: {
            name: 'twitter:image',
            content: OG_IMAGE,
          },
        },
        {
          tag: 'meta',
          attrs: {
            name: 'twitter:image:alt',
            content: OG_ALT,
          },
        },
        {
          tag: 'script',
          attrs: {
            type: 'application/ld+json',
          },
          content: JSON.stringify(jsonLd),
        },
      ],
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/d0whc3r/tailscale-socks',
        },
      ],
      customCss: ['./src/styles/custom.css'],
      sidebar: [
        {
          label: 'Guides',
          items: [
            { label: 'The three front doors', slug: 'guides/proxies' },
            { label: 'Exit nodes, subnet routers & DNS', slug: 'guides/routing' },
            { label: 'Running as a service', slug: 'guides/service' },
            { label: 'Login & state directory', slug: 'guides/state' },
          ],
        },
        {
          label: 'Reference',
          items: [
            { label: 'Parameters & flags', slug: 'reference/flags' },
            { label: 'Configuration & .env', slug: 'reference/configuration' },
            { label: 'Troubleshooting', slug: 'reference/troubleshooting' },
            { label: 'Architecture', slug: 'reference/architecture' },
          ],
        },
        {
          label: 'Project',
          items: [
            { label: 'Security policy', slug: 'project/security' },
            { label: 'Contributing', slug: 'project/contributing' },
          ],
        },
      ],
    }),
  ],
});
