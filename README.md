<p align="center">
  <img src="docs/assets/logo.svg" alt="tailscale-socks logo" width="72" height="72" />
</p>

<h1 align="center">tailscale-socks</h1>

<p align="center">
  Reach your tailnet from any local app — no <code>tailscaled</code>, no root privileges, no TUN device.
</p>

<p align="center">
  <a href="https://d0whc3r.github.io/tailscale-socks/">Documentation</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#run-in-the-background">Background service</a> ·
  <a href="#technical-documentation">Technical docs</a>
</p>

---

`tailscale-socks` joins your tailnet as a single **userspace** WireGuard binary (`tsnet`) and opens three optional local listeners on `127.0.0.1`:

| Front door | Default | What it gives you |
|---|---|---|
| **SOCKS5** | `127.0.0.1:1080` | TCP into the tailnet, with MagicDNS and split DNS resolved on the tailnet side (`socks5h://`) |
| **HTTP proxy** | `127.0.0.1:8080` | `CONNECT` tunnels and plain proxied HTTP requests |
| **DNS** | `127.0.0.1:5354` | MagicDNS, split DNS and exit-node resolvers over UDP and TCP (no root, no mDNS collision) |

Outbound traffic can leave through an **exit node**, and **subnet routers** work by default. This node only consumes the tailnet: no route or exit-node advertising, no Taildrop, no `serve`/`funnel`, and no Tailscale SSH.

## Contents

- [Quick start](#quick-start)
- [Run in the background](#run-in-the-background)
- [Common workflows](#common-workflows)
- [Commands](#commands)
- [Technical documentation](#technical-documentation)
- [Parameters](#parameters)
- [Security](#security)
- [License](#license)

## Quick start

### 1. Install in one command

Unpacks the latest release into your home directory (`~/.local/bin` and `~/.local/share`, or `~/bin` on Windows) with no administrator privileges:

```sh
curl -fsSL https://d0whc3r.github.io/tailscale-socks/install.sh | sh
```

The installer also adds the zsh helpers to `~/.zshrc` (or `$ZDOTDIR/.zshrc`) and creates a commented `~/.tailscale/.env` template without overwriting an existing one. Later, update binary and helpers in place with:

```sh
tailscale-socks upgrade
```

### 2. Start and sign in

```sh
tailscale-socks
```

The first run prints a login URL. Approve it in your browser and the node joins your tailnet as `ts-proxy`; credentials are saved locally so subsequent runs start immediately. For unattended setups, export `TS_AUTHKEY=tskey-auth-...`.

### 3. Point any app at loopback

```sh
# SOCKS5 (use socks5h:// or --socks5-hostname so names resolve on the tailnet)
curl --socks5-hostname 127.0.0.1:1080 http://peer.tailnet.ts.net/
ALL_PROXY=socks5h://127.0.0.1:1080 some-app

# HTTP proxy
curl --proxy http://127.0.0.1:8080 http://peer.tailnet.ts.net/

# Tailnet DNS
dig @127.0.0.1 -p 5354 peer.tailnet.ts.net
```

## Run in the background

Open a new shell (or run `source "$HOME/.local/share/tailscale-socks/contrib/tailscale-socks.zsh"`) to register a per-user background service on **macOS** (`launchd`), **Linux** (`systemd`), or **Windows** (Task Scheduler):

```sh
ts_install      # register the user service, enable autostart, start it
ts_status       # service state, listener probes, and node summary
ts_proxy on     # export proxy variables in the current shell
```

Additional helpers (`ts_up`, `ts_down`, `ts_restart`, `ts_logs`, `ts_uninstall`) are documented in [docs/service.md](docs/service.md).

## Common workflows

**Route outbound traffic through an exit node:**

```sh
tailscale-socks --exit-node auto
```

**Inspect what this node can reach without starting listeners:**

```sh
tailscale-socks status
```

**Run only the SOCKS5 listener** (every listener is optional; an empty address disables it):

```sh
tailscale-socks -e auto -s 127.0.0.1:1080 -p '' -d ''
```

## Commands

```sh
tailscale-socks           # run the proxies (default command)
tailscale-socks status    # join, print reachable peers/exits/routes, exit
tailscale-socks config    # print resolved settings without joining a tailnet
tailscale-socks upgrade   # update binary and shell helpers to the latest release
tailscale-socks --help    # show help (also: run --help)
```

## Technical documentation

Full guides and deep technical references live on the [documentation site](https://d0whc3r.github.io/tailscale-socks/) and in `docs/`:

- **Guides**
  - [The three front doors](docs/proxies.md) — how SOCKS5, HTTP and DNS work, and why `socks5h://` matters
  - [Exit nodes, subnet routers & DNS](docs/routing.md) — exit-node selectors, subnet routing and local LAN access
  - [Running as a service](docs/service.md) — `launchd`, `systemd`, Task Scheduler and zsh helpers
  - [Login & state directory](docs/state.md) — persistence, auth keys and `TS_CONTROL_URL` (Headscale)
- **Reference**
  - [Parameters & flags](docs/flags.md) — every CLI flag, alias and environment variable explained
  - [Configuration & `.env`](docs/configuration.md) — precedence rules, `.env` files and `tailscale-socks config`
  - [Troubleshooting](docs/troubleshooting.md) — common startup, DNS, proxy and tailnet errors with fixes
  - [Architecture](docs/architecture.md) — package layout, interfaces and design invariants
- **Project**
  - [Security policy](SECURITY.md) — threat model and private vulnerability reporting
  - [Contributing](CONTRIBUTING.md) — building from source, testing, release archives and checksums
  - [.env.example](.env.example) — every environment variable with its default

## Parameters

Settings resolve in order: CLI flags, environment variables, `.env` next to the binary, then `~/.tailscale/.env`.

| Flag | Alias | Env | Default | Meaning |
|---|---|---|---|---|
| `--hostname` | `-n` | `TSPROXY_HOSTNAME` | `ts-proxy` | node name on the tailnet |
| `--auth-key` | `-k` | `TS_AUTHKEY` | none | auth key for unattended login |
| `--state-dir` | `-D` | `TSPROXY_STATE_DIR` | per-user config dir | where the login is persisted |
| `--socks5` | `-s` | `TSPROXY_SOCKS5` | `127.0.0.1:1080` | SOCKS5 listen address; empty disables |
| `--http` | `-p` | `TSPROXY_HTTP` | `127.0.0.1:8080` | HTTP proxy listen address; empty disables |
| `--dns` | `-d` | `TSPROXY_DNS` | `127.0.0.1:5354` | DNS listen address (UDP+TCP); empty disables |
| `--exit-node` | `-e` | `TSPROXY_EXIT_NODE` | `off` | `auto`, `auto:<expr>`, peer name, Tailscale IP, or `off` |
| `--exit-node-allow-lan` | `-l` | `TSPROXY_EXIT_NODE_ALLOW_LAN` | off | keep the local LAN reachable while an exit node is in use |
| `--accept-routes` | `-r` | `TSPROXY_ACCEPT_ROUTES` | on | accept subnet routes; turn off with `--no-accept-routes` |
| `--accept-dns` | `-a` | `TSPROXY_ACCEPT_DNS` | on | use the tailnet DNS config (required by `--dns`); off with `--no-accept-dns` |
| `--verbose` | `-v` | `TSPROXY_VERBOSE` | off | also log tsnet internals |
| `--version` | `-V` | | | print the version |
| `--help` | `-h` | | | show help |

Tailscale also reads `TS_CONTROL_URL` (for Headscale or custom control servers) and `TSNET_FORCE_LOGIN=1` (to apply an auth key to an already logged-in node).

## Security

The local proxies and DNS server have **no authentication** and bind to `127.0.0.1` by default. Never bind them to `0.0.0.0` on an untrusted network. Keep `.env` files at `0600` and treat the state directory as a secret; neither is ever logged. Report vulnerabilities privately via [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © d0whc3r
