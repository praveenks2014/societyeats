# Dependency audit

Goal: zero critical and zero high findings in `npm audit` (production and dev). Result: **0 critical, 0 high**, 10 moderate (the December 2026 refresh at the end replaces the earlier lists).

## Before (2026-10-23, `npm audit`)

```
# npm audit report

@vitest/mocker  <=4.1.11
Severity: moderate
Vitest: Path Traversal / Arbitrary File Read via @vitest/mocker Redirect Mock - https://github.com/advisories/GHSA-82fw-gwwq-j7x9
Vitest: Code injection via unauthenticated manual mock registration - https://github.com/advisories/GHSA-qxg6-89mg-rqv8
Depends on vulnerable versions of vite
fix available via `npm audit fix --force`
Will install vitest@5.0.5, which is a breaking change
node_modules/@vitest/mocker
  vitest  <=4.1.10
  Depends on vulnerable versions of @vitest/mocker
  Depends on vulnerable versions of tinypool
  Depends on vulnerable versions of vite
  Depends on vulnerable versions of vite-node
  node_modules/vitest

drizzle-orm  <0.45.2
Severity: high
Drizzle ORM has SQL injection via improperly escaped SQL identifiers - https://github.com/advisories/GHSA-gpj5-g38j-94v9
fix available via `npm audit fix --force`
Will install drizzle-orm@0.45.4, which is a breaking change
node_modules/drizzle-orm

esbuild  <=0.24.2
Severity: moderate
esbuild enables any website to send any requests to the development server and read the response - https://github.com/advisories/GHSA-67mh-4wv8-2f99
fix available via `npm audit fix --force`
Will install drizzle-kit@0.31.11, which is a breaking change
node_modules/@esbuild-kit/core-utils/node_modules/esbuild
node_modules/esbuild
node_modules/vite/node_modules/esbuild
  @esbuild-kit/core-utils  *
  Depends on vulnerable versions of esbuild
  node_modules/@esbuild-kit/core-utils
    @esbuild-kit/esm-loader  *
    Depends on vulnerable versions of @esbuild-kit/core-utils
    node_modules/@esbuild-kit/esm-loader
      drizzle-kit  0.9.1 - 0.9.54 || 0.12.9 - 1.0.0-beta.1-fd8bfcc
      Depends on vulnerable versions of @esbuild-kit/esm-loader
      Depends on vulnerable versions of esbuild
      node_modules/drizzle-kit
  vite  <=6.4.3
  Depends on vulnerable versions of esbuild
  node_modules/vite
    vite-node  <=2.2.0-beta.2
    Depends on vulnerable versions of vite
    node_modules/vite-node

follow-redirects  1.16.0
Severity: high
follow-redirects array-form headers bypass cross-origin credential stripping - https://github.com/advisories/GHSA-q3jh-wrc6-jgq8
follow-redirects sensitiveHeaders regex escaping can expose credential headers - https://github.com/advisories/GHSA-8r9p-f939-6h3c
fix available via `npm audit fix`
node_modules/follow-redirects

glob  10.2.0 - 10.4.5
Severity: high
glob CLI: Command injection via -c/--cmd executes matches with shell:true - https://github.com/advisories/GHSA-5j98-mcp5-4vw2
fix available via `npm audit fix --force`
Will install eslint-config-next@16.4.3, which is a breaking change
node_modules/glob
  @next/eslint-plugin-next  14.0.5-canary.0 - 15.0.0-rc.1
  Depends on vulnerable versions of glob
  node_modules/@next/eslint-plugin-next
    eslint-config-next  14.0.5-canary.0 - 15.0.0-rc.1
    Depends on vulnerable versions of @next/eslint-plugin-next
    node_modules/eslint-config-next

next  9.3.4-canary.0 - 16.3.0-preview.10
Severity: critical
Next.js self-hosted applications vulnerable to DoS via Image Optimizer remotePatterns configuration - https://github.com/advisories/GHSA-9g9p-9gw9-jx7f
Next.js HTTP request deserialization can lead to DoS when using insecure React Server Components - https://github.com/advisories/GHSA-h25m-26qc-wcjf
Next.js: HTTP request smuggling in rewrites - https://github.com/advisories/GHSA-ggv3-7p47-pfv8
Next.js: Unbounded next/image disk cache growth can exhaust storage - https://github.com/advisories/GHSA-3x4c-7xq6-9pq8
Next.js has a Denial of Service with Server Components - https://github.com/advisories/GHSA-q4gf-8mx6-v5v3
Next.js Vulnerable to Denial of Service with Server Components - https://github.com/advisories/GHSA-8h8q-6873-q5fj
Next.js's Middleware / Proxy redirects can be cache-poisoned - https://github.com/advisories/GHSA-3g8h-86w9-wvmq
Next.js vulnerable to cross-site scripting in App Router applications using CSP nonces - https://github.com/advisories/GHSA-ffhc-5mcf-pf4q
Next.js vulnerable to cache poisoning via collisions in React Server Component cache-busting - https://github.com/advisories/GHSA-vfv6-92ff-j949
Next.js has cross-site scripting in beforeInteractive scripts with untrusted input - https://github.com/advisories/GHSA-gx5p-jg67-6x7h
Next.js has a Denial of Service in the Image Optimization API - https://github.com/advisories/GHSA-h64f-5h5j-jqjh
Next.js vulnerable to server-side request forgery in applications using WebSocket upgrades - https://github.com/advisories/GHSA-c4j6-fc7j-m34r
Next.js vulnerable to cache poisoning in React Server Component responses - https://github.com/advisories/GHSA-wfc6-r584-vfw7
Next.js has a Middleware / Proxy bypass in Pages Router applications using i18n - https://github.com/advisories/GHSA-36qx-fr4f-26g5
Next.js: Denial of Service in App Router using Server Actions - https://github.com/advisories/GHSA-m99w-x7hq-7vfj
Next.js: Server-Side Request Forgery in Server Actions on custom servers - https://github.com/advisories/GHSA-89xv-2m56-2m9x
Next.js: Cache confusion of response bodies for requests with bodies - https://github.com/advisories/GHSA-68g3-v927-f742
Next.js: Cache confusion of response bodies for requests with bodies containing invalid UTF-8 byte sequences - https://github.com/advisories/GHSA-4633-3j49-mh5q
Next.js: Unbounded Server Action payload in Edge runtime - https://github.com/advisories/GHSA-4c39-4ccg-62r3
Next.js: Server-Side Request Forgery in rewrites via attacker-controlled destination hostname - https://github.com/advisories/GHSA-p9j2-gv94-2wf4
Next.js: Unauthenticated disclosure of internal Server Function endpoints - https://github.com/advisories/GHSA-955p-x3mx-jcvp
Next.js: Unauthenticated Remote Code Execution on windows-hosted servers - https://github.com/advisories/GHSA-p293-qw3h-jr36
Next.js: Unauthenticated Remote Code Execution in Image Optimization API when AVIF files are used - https://github.com/advisories/GHSA-2xp9-vwfh-vxw4
Next.js: Unauthenticated Remote Code Execution in Image Optimization API when SVG files are used - https://github.com/advisories/GHSA-2464-fhr4-w9xw
Next.js: Denial of Service in App Router using Server Actions - https://github.com/advisories/GHSA-p3m5-59mp-jv5r
Depends on vulnerable versions of postcss
fix available via `npm audit fix --force`
Will install next@16.4.3, which is a breaking change
node_modules/next

postcss  <=8.5.22
Severity: high
PostCSS has XSS via Unescaped </style> in its CSS Stringify Output - https://github.com/advisories/GHSA-qx2v-qp2m-jg93
PostCSS: Arbitrary file read and information disclosure via attacker-controlled sourceMappingURL in CSS comments - https://github.com/advisories/GHSA-6g55-p6wh-862q
PostCSS: incomplete fix of GHSA-6g55-p6wh-862q — attacker-controlled sourceMappingURL reads arbitrary .map files when `from` is unset - https://github.com/advisories/GHSA-fxqj-rqcc-2cmp
PostCSS: Path Traversal in Previous Source Map Auto-Loading (sourceMappingURL) leads to Arbitrary .map File Disclosure - https://github.com/advisories/GHSA-r28c-9q8g-f849
fix available via `npm audit fix --force`
Will install next@16.4.3, which is a breaking change
node_modules/next/node_modules/postcss

postcss-selector-parser  <7.1.6
Severity: moderate
PostCSS: Quadratic complexity in flat selector parsing allows CPU exhaustion - https://github.com/advisories/GHSA-rj75-hqrm-r3gf
fix available via `npm audit fix --force`
Will install tailwindcss@4.3.3, which is a breaking change
node_modules/postcss-selector-parser
  postcss-nested  2.0.3 - 6.2.0
  Depends on vulnerable versions of postcss-selector-parser
  node_modules/postcss-nested
  tailwindcss  <=0.0.0-oxide-insiders.ff2c25f || 0.5.0 - 3.4.19
  Depends on vulnerable versions of postcss-nested
  Depends on vulnerable versions of postcss-selector-parser
  node_modules/tailwindcss

source-map-js  1.0.0 - 1.2.1
Severity: high
source-map-js allows event-loop denial of service through indexed source-map section offsets - https://github.com/advisories/GHSA-68fv-2mgg-jv7q
fix available via `npm audit fix`
node_modules/source-map-js

tinypool  <=2.1.1
Severity: critical
Tinypool: Prototype Pollution gadget in worker options leads to Remote Code Execution - https://github.com/advisories/GHSA-5gmw-xhrv-c9v3
Tinypool: Prototype Pollution Gadget to RCE in run() options - https://github.com/advisories/GHSA-85c8-ppgw-ccpr
fix available via `npm audit fix --force`
Will install vitest@5.0.5, which is a breaking change
node_modules/tinypool

uuid  <11.1.1
Severity: moderate
uuid: Missing buffer bounds check in v3/v5/v6 when buf is provided - https://github.com/advisories/GHSA-w5hq-g745-h8pq
No fix available
node_modules/uuid
  gaxios  6.4.0 - 6.7.1
  Depends on vulnerable versions of uuid
  node_modules/gaxios
  teeny-request  3.9.1 - 9.0.0
  Depends on vulnerable versions of uuid
  node_modules/teeny-request
    @google-cloud/storage  2.2.0 - 2.5.0 || 5.19.0 - 8.0.0
    Depends on vulnerable versions of retry-request
    Depends on vulnerable versions of teeny-request
    node_modules/@google-cloud/storage
      @replit/object-storage  *
      Depends on vulnerable versions of @google-cloud/storage
      node_modules/@replit/object-storage
    retry-request  7.0.0 - 7.0.2
    Depends on vulnerable versions of teeny-request
    node_modules/retry-request



26 vulnerabilities (15 moderate, 8 high, 3 critical)

To address issues that do not require attention, run:
  npm audit fix

To address all issues possible (including breaking changes), run:
  npm audit fix --force

Some issues need review, and may require choosing
a different dependency.
```

## Changes

| Package | Before | After |
| --- | --- | --- |
| next | ^14.2.20 (14.2.35) | 16.4.3 (exact) |
| react / react-dom | ^18.3.1 | 19.3.1 (exact) |
| @types/react, @types/react-dom | 18.x | 19.3.0 |
| eslint-config-next | ^14.2.35 | 16.4.3 |
| eslint | ^8.57.1 | 9.39.5 (flat config; required by eslint-config-next 16) |
| vitest | ^2.1.9 | 5.0.5 (exact) |
| vite | transitive | 7.3.7 (peer of vitest 5, patched) |
| drizzle-orm | ^0.36.4 | 0.45.4 (exact) |
| zod | ^3.23.8 | 4.6.7 (exact; GHSA-mrhx-c7xc-m3w5 high advisory published after the first pass, fixed only in 4.6.6+) |
| drizzle-kit | ^0.28.1 | 0.31.11 |
| @types/node | ^20 | 22 (vitest 5 peer) |
| follow-redirects, source-map-js, glob, postcss | vulnerable | patched via `npm audit fix` / the upgrades above |

framer-motion 11.18.2 already declares React 19 as a peer and needed no change; razorpay, sharp, jose, zod and the other dependencies have no React/Next coupling. Node requirement is now `>=22.12` (vitest 5; Next 16 itself needs >=20.9), and `.replit` uses `nodejs-22`.

## After (`npm audit`, re-run 2026-11-06)

A later pass found `follow-redirects 1.16.0–1.16.1` (GHSA-mrwp-f3q8-3g9p, high; path `razorpay → axios → follow-redirects`). `npm audit fix` moved it to 1.16.2 (lockfile only; no `package.json` change).

```
# npm audit report

esbuild  <=0.24.2
Severity: moderate
esbuild enables any website to send any requests to the development server and read the response - https://github.com/advisories/GHSA-67mh-4wv8-2f99
fix available via `npm audit fix --force`
Will install drizzle-kit@0.18.1, which is a breaking change
node_modules/@esbuild-kit/core-utils/node_modules/esbuild
  @esbuild-kit/core-utils  *
  Depends on vulnerable versions of esbuild
  node_modules/@esbuild-kit/core-utils
    @esbuild-kit/esm-loader  *
    Depends on vulnerable versions of @esbuild-kit/core-utils
    node_modules/@esbuild-kit/esm-loader
      drizzle-kit  0.19.0 - 1.0.0-beta.1-fd8bfcc
      Depends on vulnerable versions of @esbuild-kit/esm-loader
      node_modules/drizzle-kit

minimatch  7.0.0 - 11.0.0
Severity: moderate
minimatch has potential denial of service via globparts amplification - https://github.com/advisories/GHSA-g3hv-75wg-m249
fix available via `npm audit fix --force`
Will install eslint-config-next@15.5.29, which is a breaking change
node_modules/@typescript-eslint/typescript-estree/node_modules/minimatch
  @typescript-eslint/typescript-estree  >=6.16.0
  Depends on vulnerable versions of minimatch
  node_modules/@typescript-eslint/typescript-estree
    @typescript-eslint/parser  >=6.16.0
    Depends on vulnerable versions of @typescript-eslint/typescript-estree
    node_modules/@typescript-eslint/parser
      @typescript-eslint/eslint-plugin  >=6.16.0
      Depends on vulnerable versions of @typescript-eslint/parser
      Depends on vulnerable versions of @typescript-eslint/type-utils
      Depends on vulnerable versions of @typescript-eslint/utils
      node_modules/@typescript-eslint/eslint-plugin
      typescript-eslint  *
      Depends on vulnerable versions of @typescript-eslint/eslint-plugin
      Depends on vulnerable versions of @typescript-eslint/parser
      Depends on vulnerable versions of @typescript-eslint/typescript-estree
      Depends on vulnerable versions of @typescript-eslint/utils
      node_modules/typescript-eslint
        eslint-config-next  >=15.6.0-canary.0
        Depends on vulnerable versions of typescript-eslint
        node_modules/eslint-config-next
    @typescript-eslint/type-utils  >=6.16.0
    Depends on vulnerable versions of @typescript-eslint/typescript-estree
    Depends on vulnerable versions of @typescript-eslint/utils
    node_modules/@typescript-eslint/type-utils
    @typescript-eslint/utils  >=6.16.0
    Depends on vulnerable versions of @typescript-eslint/typescript-estree
    node_modules/@typescript-eslint/utils

uuid  <11.1.1
Severity: moderate
uuid: Missing buffer bounds check in v3/v5/v6 when buf is provided - https://github.com/advisories/GHSA-w5hq-g745-h8pq
No fix available
node_modules/uuid
  gaxios  6.4.0 - 6.7.1
  Depends on vulnerable versions of uuid
  node_modules/gaxios
  teeny-request  3.9.1 - 9.0.0
  Depends on vulnerable versions of uuid
  node_modules/teeny-request
    @google-cloud/storage  2.2.0 - 2.5.0 || 5.19.0 - 8.0.0
    Depends on vulnerable versions of retry-request
    Depends on vulnerable versions of teeny-request
    node_modules/@google-cloud/storage
      @replit/object-storage  *
      Depends on vulnerable versions of @google-cloud/storage
      node_modules/@replit/object-storage
    retry-request  7.0.0 - 7.0.2
    Depends on vulnerable versions of teeny-request
    node_modules/retry-request

18 moderate severity vulnerabilities

To address issues that do not require attention, run:
  npm audit fix

To address all issues possible (including breaking changes), run:
  npm audit fix --force

Some issues need review, and may require choosing
a different dependency.
```

## Remaining moderate findings (0 critical, 0 high)

| Package(s) | Path | Scope | Why it remains |
| --- | --- | --- | --- |
| `esbuild <=0.24.2`, `@esbuild-kit/core-utils`, `@esbuild-kit/esm-loader` | `drizzle-kit` → `@esbuild-kit/esm-loader` → `@esbuild-kit/core-utils` → `esbuild@0.18` | dev (migration CLI) | The advisory is about a dev server reachable from websites; drizzle-kit runs no dev server. The only "fix" npm offers is downgrading drizzle-kit to 0.18.1. |
| `minimatch 7–11`, `typescript-eslint`, `@typescript-eslint/*` | `eslint-config-next@16` → `typescript-eslint` → `@typescript-eslint/typescript-estree` → `minimatch` | dev (lint) | ReDoS in glob parsing of patterns, not of untrusted input; the only "fix" is downgrading eslint-config-next to 15.5.29, which does not match Next 16. |
| `uuid <11.1.1`, `gaxios`, `teeny-request`, `retry-request`, `@google-cloud/storage`, `@replit/object-storage` | `@replit/object-storage` → `@google-cloud/storage` → `teeny-request`/`gaxios` → `uuid@9` | production | No upstream fix. Affects `uuid` v3/v5/v6 called with a caller-supplied buffer, which these packages do not do. |


## December 2026 refresh (`npm audit`, 24 Dec 2026)

Advisories published after the last merge took a fresh `npm ci && npm audit` on `755882f` from 0 critical / 0 high to **2 critical, 1 high, 21 moderate**. After the changes below: **0 critical, 0 high, 10 moderate**.

| Package | Was | Now | Severity | Where it runs | Change |
| --- | --- | --- | --- | --- | --- |
| `axios` (via `razorpay`) | 1.20.0 | 1.23.0 | high (GHSA-6746-99mh-37fc, GHSA-26pv-57r2-4g6r) | **production**, every Razorpay API call | `razorpay` ^2.9.9 and an `overrides` entry `axios: ^1.23.0` |
| `vite` | 7.3.7 | 7.3.8 | critical (GHSA-p4f5-76q4-ffq7, dev-server RCE) | tests only (`vitest`) | exact pin bumped |
| `cross-spawn` (via `eslint`) | 7.0.6 | 7.1.2 | critical (three Windows-only injection advisories) | lint only | `overrides` entry `cross-spawn: ^7.1.2` |
| `razorpay` | 2.9.8 | 2.9.9 | n/a | production | patch |
| `next`, `eslint-config-next` | 16.4.3 | 16.5.3 | n/a | production / lint | minor, bumped together |
| `@playwright/test` | ^1.64.1 | ^1.66.1 | n/a | e2e | minor |
| `vitest` | 5.0.5 | 5.1.2 | n/a | tests | minor |

`npm audit fix` (no `--force`) also cleared `fast-xml-parser`, `minimatch`, `postcss-selector-parser`, `semver` and the `typescript-eslint` chain with lockfile-only updates. `tests/unit/razorpay-http.test.ts` runs the real SDK and axios against a local stub server and pins the request URL, Basic auth header and JSON body; it passes unchanged on axios 1.20.0 and 1.23.0.

### Remaining moderate findings (10)

| Package | Why it stays |
| --- | --- |
| `@esbuild-kit/core-utils`, `@esbuild-kit/esm-loader`, `esbuild` (<=0.24.2), `drizzle-kit` | the `drizzle-kit` CLI (dev only, never in the running app); the only fix is a breaking drizzle-kit change |
| `@replit/object-storage`, `@google-cloud/storage`, `retry-request`, `teeny-request`, `gaxios`, `uuid` (<11.1.1) | the Replit Object Storage client; no upstream release fixes the chain (a `uuid` buffer-bounds check that applies only to v3/v5/v6 called with a caller-supplied buffer, which this code never does) |

The Replit package firewall blocks packages with critical advisories. None of the installed packages has one any more; a firewall block cannot be rehearsed outside Replit, so the first `npm ci` on Replit is the check, and a blocked package would be named in its output.
