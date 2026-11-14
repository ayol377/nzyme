# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Nzyme 2.0 — a network defense / monitoring system. Three deployable artifacts live in one repo:

| Path            | Language        | Role |
| --------------- | --------------- | ---- |
| `src/`          | Java 25 (Maven) | The **node**: REST API, data processing, PostgreSQL persistence, web-interface serving |
| `tap/`          | Rust (edition 2024) | The **tap**: captures 802.11 / Bluetooth / ethernet traffic, POSTs aggregated reports to the node |
| `web-interface/`| React 19 (Vite)  | Single-page UI, bundled into the node JAR at build time |
| `nzyme-util/`   | Rust            | CLI utility: device listing, firmware flash/verify, release verification, Sona config generation |

Node version and tap version are kept in lockstep (`2.0.0-alpha.N-SNAPSHOT` in both `pom.xml` and `tap/Cargo.toml`).

## Build & test

### Node (Java)

```sh
mvn package                          # full build incl. web-interface + JRE download + .deb
mvn package -DskipTests              # what CI runs first
mvn package -Dskip.web.build         # skip the npm build (much faster iteration on Java only)
mvn -P aarch64 package               # bundle an aarch64 JRE instead of x64
mvn test                             # TestNG suite (needs PostgreSQL, see below)
mvn test -Dtest=DatabaseImplTest     # single test class
mvn test -Dtest=DatabaseImplTest#someMethod
```

**Tests require a live PostgreSQL.** `MockNzyme` loads `src/test/resources/nzyme-test-complete-valid.conf.test`, which
defaults to `postgresql://localhost:5432/nzyme-java-tests?user=nzyme` and is overridden by the `TEST_DATABASE_URL`
env var. `MockNzyme` runs Liquibase migrations against that database on construction — tests are not hermetic and
share schema state. `crypto_test/`, `plugin_test/` and `test_data_dir/` at the repo root are working directories
that tests write into; they are committed empty and must stay present.

### Tap and nzyme-util (Rust)

```sh
cd tap && cargo build --release
cd tap && ./lint.sh                  # clippy pedantic, warnings denied, with three project-wide allows
cd nzyme-util && cargo build --release
```

Building the tap needs `build-essential pkg-config libudev-dev libdbus-1-dev libpcap-dev libssl-dev`.

### Web interface

```sh
cd web-interface
npm install
npm start        # Vite dev server against a real node (port 8080)
npm run demo     # dev server against the fictional demo dataset, no backend needed
npm run build    # production bundle into web-interface/build/
npm run build:demo   # static demo bundle into web-interface/build-demo/
npm run lint     # eslint over src/
npm run lintfix
```

`build-demo/` expects to be served from the root of a static server with an SPA fallback, so client-side routes
resolve.

**The build needs IQSOC's UI library**, which is private and not in this repository. `vite.config.js` aliases `@/` to
its `src/` directory, read from `IQ_UI_PATH` (default `~/Projects/IQSOC/web/ui/src`), and stops with an error naming
the path when it is missing. Never copy the library's files into this repository: nzyme is public and SSPL, the
library is not. Its npm dependencies are pinned here, at the library's exact versions, and listed in
`resolve.dedupe`, so the library's files take React and the rest from this `node_modules`. Bump them together with
the library.

`mvn package` drives this through `frontend-maven-plugin` (pinned Node/npm versions from `pom.xml` properties), then
copies `web-interface/build` into the JAR at `web-interface/assets`, so a machine building the JAR or `.deb` needs
the IQ library at `IQ_UI_PATH` too. The `-Dskip.web.build` flag deactivates the `web-interface-build` profile. Note
`mvn clean` also deletes `web-interface/node_modules`.

The node does not serve the built `index.html`. `IndexHtmlGenerator` renders
`src/main/resources/web-interface/index.html.template` (which injects `window.appConfig`) and links the files that
`AssetManifest` reads from `build/asset-manifest.json`: a flat map whose values are `/static/js/<file>` and
`/static/css/<file>`. A small plugin in `vite.config.js` writes that manifest with only the entry module and its CSS;
the template loads the entry as `<script type="module">`, and the entry loads every other chunk by relative URL.
Production builds use relative URLs between built files because the node serves them under `<prefix>/assets/`.

### Running a node

```sh
java -jar target/nzyme-<version>.jar -c /path/to/nzyme.conf   # see nzyme.conf.example
```

Other flags: `-m` migrate-database-only, `-d`/`-t` debug/trace logging, `-b` bootstrap test mode, `-p` skip PID check.
Requires Java 17 or 25 — `Main` hard-exits on any other major version.

## Architecture

### Node composition

`NzymeNodeImpl` is the composition root: it constructs every service (~40 of them) and `NzymeNode` is the interface
passed to essentially everything else. New subsystems get a field there, an accessor on `NzymeNode`, and a
corresponding stub in `MockNzyme` — **`MockNzyme` must be kept in sync or tests stop compiling.**

Cross-cutting node services worth knowing:

- **`Database` / `DatabaseImpl`** — JDBI 3 over PostgreSQL. Schema is Liquibase; **all changesets live in the single
  file `src/main/resources/db/migrations.xml`** and new ones are appended at the end with a descriptive `id`.

  **Never read that file by eye to learn a table's columns.** It is ~8500 lines of appended history: columns are
  renamed (`renameColumn`), dropped as redundant (`dropColumn`), retyped (`modifyDataType`), have their nullability
  changed (`dropNotNullConstraint`), and some DDL is issued as raw `<sql>` that no Liquibase element records. A
  schema derived from `createTable`/`addColumn` alone describes a database that does not exist, and has produced
  shipped bugs — queries against dropped columns, and a mapper reading a nullable column with `ResultSet.getInt`,
  which reports SQL NULL as `0`.

  Use the resolved reference instead, which replays the whole history:

  ```sh
  cat tools/database-schema.md                        # every table, with type and nullability
  python3 tools/resolve-schema.py l4_sessions dns_log # just these tables
  python3 tools/resolve-schema.py                     # regenerate after adding changesets
  ```

  The generator reports any raw `<sql>` DDL it could not parse, so a blind spot is visible rather than silent.
- **`RegistryImpl`** — key/value config store in the DB, namespaced per component (`new RegistryImpl(this, "core")`),
  used for runtime-changeable settings that don't belong in `nzyme.conf`.
- **`ClusterManager` / `NodeManager`** — multi-node clustering. Inter-node RPC is a **PostgreSQL-backed message bus**
  (`PostgresMessageBusImpl`) plus a **PostgreSQL-backed task queue** (`PostgresTasksQueueImpl`) with registered
  `TaskHandler`s — there is no separate broker.
- **`PeriodicalManager`** (`periodicals/`) and Quartz (`db/quartz.sql`) — scheduled background work.
- **`Crypto`** — Tink/BouncyCastle; PGP for release verification, TLS cert management for the web server.
- **`Subsystems`** — per-organization/tenant feature gates (`Subsystem.DOT11`, `BLUETOOTH`, `UAV`, `ETHERNET`).
  Ingestion endpoints check these before accepting reports.

### Tap → node data flow

This is the main data path and it is worth tracing before touching anything protocol-related:

1. The Rust tap captures packets, aggregates into per-protocol tables, and POSTs JSON to
   `/api/taps/tables/<protocol>/...` (`TablesResource`) authenticated by tap secret (`@TapSecured` →
   `TapAuthenticationFilter` → `AuthenticatedTap` principal carrying org/tenant IDs).
2. `TablesResource` checks the subsystem gate, then hands the report to `TablesService`.
3. `TablesService` holds one `DataTable` per protocol keyed by name (`dot11`, `bluetooth`, `uav`, `arp`, `dhcp`,
   `tcp`, `udp`, `dns`, `ssh`, `socks`, `ntp`, `rtsp`, `nat`, `webrtc`, `portalintegrity`) and dispatches onto a fixed
   report-processor pool (`performance.report_processor_pool_size`). Each `DataTable` also implements
   `retentionClean()`, called hourly.
4. Query-side code lives in domain packages (`dot11/`, `ethernet/`, `bluetooth/`, `uav/`, `assets/`, …) and is read by
   the user-facing REST resources.

**Adding a new protocol/table touches all of:** tap Rust capture + report struct, a `...Report` DTO under
`rest/resources/taps/reports/tables/`, a `TablesResource` endpoint, a `DataTable` implementation registered in
`TablesService`, Liquibase changesets, query/domain classes, a user-facing REST resource, and web-interface pages.

### REST layer

Jersey 4 / `jakarta.ws.rs`, wired in `NzymeHttpServer` — every resource class must be explicitly `register()`ed there.
Four authentication filters coexist and each has its own annotation and principal:

| Annotation              | Filter                        | Principal |
| ----------------------- | ----------------------------- | --------- |
| `@RESTSecured`          | `RESTAuthenticationFilter`    | `AuthenticatedUser` (session bearer token) |
| `@PreMFASecured`        | `PreMFAAuthenticationFilter`  | user mid-MFA |
| `@TapSecured`           | `TapAuthenticationFilter`     | `AuthenticatedTap` |
| `@PrometheusBasicAuthSecured` | `PrometheusBasicAuthFilter` | metrics scraper |

Conventions: request bodies in `rest/requests/`, responses as AutoValue types in `rest/responses/`, and resources that
accept a tap-scoped query extend **`TapDataHandlingResource`** — its `parseAndValidateTapIds` is how multi-tenant
authorization is enforced (a caller may pass `*` or a CSV of tap UUIDs; anything they cannot see is rejected). Any
new data-reading endpoint must go through it rather than trusting caller-supplied tap IDs.

The `@RESTSecured` bearer token is either a session ID or an API key (prefix `nzk_`, see `ApiKeys`). API keys carry
the creating user's permissions. Anything that manages credentials (passwords, MFA, API keys, sessions, public
dashboard shares) is marked `@SessionOnly` and rejects API keys.

Every operation carries OpenAPI annotations (`@Tag` on the class; `@Operation`, `@ApiResponse` and `@Parameter` on the
method, with `@Parameter(hidden = true)` on the `SecurityContext`). `swagger-maven-plugin` regenerates the committed
`openapi/openapi.json` at `process-classes`, merged over the hand-written `openapi/base.yaml`, so commit the
regenerated spec together with resource changes.

Multi-tenancy is organization → tenant → tap, with per-user permissions; see `security/authentication/`.

### Web interface

React 19 SPA in plain JavaScript, built with Vite (`@vitejs/plugin-react`, `@tailwindcss/vite`). Routing is
centralized in `src/util/ApiRoutes.js` and mounted in `src/App.jsx` with react-router. Backend calls go through
`src/util/RESTClient.js` (axios; bearer token from `Store`, base URI from `window.appConfig.nzymeApiUri` injected at
runtime, not build time). Per-domain API wrappers live in `src/services/*Service.js`; components are grouped by domain
under `src/components/`. Vendored Leaflet plugins sit in `web-interface/lib/`; they extend the global `L`, so import
`leaflet` before them. JSX lives in `.jsx` files only; Vite does not parse JSX in `.js`.

The console is being moved onto **IQSOC's component library** (the IQ UI: theme, `Shell`, `PageHeader`, `ListTable`,
`Stats`, chips, `FormDialog`, ...), so it looks and navigates like IQSOC's apps. The library is TypeScript and
Tailwind; plain JS imports it through Vite as `@/app/...` and `@/components/...`. Its rules are in the library's
`ui.md`: sharp 4px corners, flat panels one surface step above the page (no borders, shadows, gradients or blur),
borderless filled fields, a dither wash for selection, no text under 12px, blue only for the current place, links and
the one primary action. Read it before building new UI.

| Path | What it is |
| ---- | ---------- |
| `src/iq/iq.css` | The one stylesheet entry. Imports the IQ theme and the legacy layers, in cascade layers. |
| `src/iq/fi-bridge.css` | The legacy fi-* vocabulary restated in IQ tokens, so unconverted screens take IQ's look. |
| `src/iq/shell.css` | A denser left bar for the Shell (28px rows), in a layer above Tailwind's utilities. |
| `src/iq/IqShell.jsx` | nzyme's frame: IQ's `Shell` with nzyme's navigation, scope, tools and person menu. |
| `src/ds/` | The vendored LS · Future Industry design system the screens were written in. Read-only. |
| `src/ds-ext/` | Wrappers and CSS layers over `src/ds/` (forms, tables, overlays, `Modal`, `Dropdown`, `FiChart`). |

**Theme layering.** `src/iq/iq.css` declares the cascade layers `theme, base, legacy, nzyme, components,
utilities, shell`. The IQ theme (`@/theme.css`) supplies Tailwind's `theme` and `base` (preflight) and is the token source,
dark by default. The seven legacy stylesheets (`ds/tokens/tokens.css`, then `ds-ext/fi-ext.css`, `fi-layout.css`,
`fi-components.css`, `fi-app.css`, `fi-shell.css`, `fi-vendor.css`, in that order) load into `legacy`.
`fi-bridge.css` loads into `nzyme`: it points the `--fi-*` tokens at IQ tokens and restates the most used classes
(cards, buttons, fields, notes, tables, breadcrumbs, tabs, text colours). Tailwind's utilities come last, so IQ parts
win over every fi-* rule; `shell.css` comes after them only to tighten the Shell's left bar. Tailwind scans the library and `src/iq/` only, never the legacy screens, so a stray word in
a screen never becomes a utility.

**Shell.** `IqShell` wraps the library's `Shell` without forking it. The left bar is built from nzyme's areas,
gated by `userHasSubsystem` and `userHasPermission` as the old sidebar was; the top bar's scope holds the tap and
tenant selectors, its tools the health console, alerts, width and help. Sections fold from their headers (the Shell's own behaviour,
remembered per browser; a folded section still shows the current screen). The corner shows nzyme's N mark and
wordmark (`public/static/nzyme-mark.png`, `nzyme-wordmark.png`, cut from `navlogo_hover.png`), or the configured
`branding.sidebar_title_text` in place of the wordmark when it is not "nzyme". The library writes plain `<a href>` links and
has its own path-only router (palette, `g` keys): `IqShell` hands in-app link clicks to react-router and brings
react-router along when the library's router changes the address. The other IQ apps appear in the app switcher only
when the build sets their address (`VITE_APP_<ID>_URL`).

New screens should compose IQ parts. Existing screens still use `fi-*` classes and `ds-ext`; convert them screen by
screen, and drop the matching `fi-bridge.css` rules once nothing uses them. Nothing may reference a Bootstrap class
name. Charts still go through `ds-ext/charts.js` (`FiChart`, `fiAxis`) and Plotly through
`components/widgets/charts/LazyPlot.jsx`, which keeps plotly.js out of the entry chunk.

The IQ `Shell` carries IQ's theme menu (dark, light, same as the device). Screens restyled through `fi-bridge.css`
follow either theme; the legacy layers were drawn for dark only, so light mode is not yet reviewed.

### Demo mode

`npm run demo` (dev server) and `npm run build:demo` (static bundle in `build-demo/`) run the entire console against a
fixed, fictional dataset — no node, no taps, no database. Useful for design review and screenshots.

`src/demo/` holds it: `world.js` is the fictional deployment (one organization, one tenant, five taps, networks,
clients, assets, alerts, public dashboards), `handlers.js` is the route table, and `adapter.js` is an axios adapter
that answers from it. Endpoints with no fixture fall through to a tolerant placeholder, so an unported screen renders
empty rather than throwing. Only `src/demo-index.js` pulls this in (demo mode swaps it into `index.html` as the
entry), so no fixture data reaches a production bundle.

Two query parameters help tooling: `?latency=0` removes the simulated round-trip delay, and `?screenshot=2000` holds
the `load` event open and renders motion-free, so headless captures show settled charts rather than mid-animation.
`?screenshot` works by requesting a deliberately slow `/__hold` endpoint, which `vite.config.js` serves from the dev
server in demo mode (`npm run demo`, port 8080). A static host serving `build-demo/` needs to provide that path itself, otherwise
the flag still renders motion-free but does not delay the capture.

### Dashboard boards and displays

Read-only boards for wall screens (WiFi, traffic map globe, overview). A board (a row in `public_dashboard_shares`)
is shown by a **display**: an identity for one screen, with a key (`nzd_…`) that cannot log in, holds no
permissions and may show only the boards of its own tenant granted to it (`dashboard_displays`,
`dashboard_display_shares`). Only the key's SHA-256 is stored; the key is returned once, when the display is
created or its key rotated.

A screen opens `/d/<board token>#key=<display key>`. The route short-circuits in `App.jsx` ahead of every auth and
tenant gate; the page reads the key from the URL fragment, which browsers never send to a server or put in a
Referer, and sends it as the bearer token. On the node, `PublicDashboardResource` (`/api/dashboards/{token}`)
carries no `@RESTSecured` annotation on purpose: `RESTAuthenticationFilter` handles sessions and user API keys and
must never accept a display key, and a display key opens nothing but this endpoint. A missing or invalid key is
401; an unknown, disabled, expired or deleted board, or one not granted to the display, is an identical 404.
Boards are aggregates over a fixed window; WiFi client rows (MAC addresses) are included only when the board was
created with `include_identities`.

Boards and displays are managed by `PublicDashboardSharesResource` (`System → Dashboards & displays`), which is
org-admin and `@SessionOnly`. In demo mode the display "Lobby wall" may show every board:
`/d/<token>#key=nzd_demo-lobby-wall`.

### Code generation

- **AutoValue** — most DTOs/value types are `@AutoValue`; annotation processing runs via `maven-compiler-plugin`.
- **protobuf** — `src/main/protobuf/` compiled by `protoc-jar-maven-plugin` at `generate-sources`.
- **Plugins** — `app.nzyme.plugin` is an *external* dependency (`nzymeplugin.version`); `PluginLoader` loads JARs from
  the configured plugin directory via reflection. Types shared with plugins must stay compatible with that artifact.

## Workflow conventions (from CONTRIBUTING.md)

- Signed commits are required.
- One PR per feature/fix; every PR links an assigned issue ticket.
- Commit messages include the ticket number (existing history: `STUN filters #1492`).
- Branch names start with the issue number: `1492-stun-filters`.
- PRs need tests and updated docs before merge.
