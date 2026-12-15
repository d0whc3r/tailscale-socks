import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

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
