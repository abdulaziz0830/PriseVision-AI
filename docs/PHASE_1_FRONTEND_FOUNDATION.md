> Historical foundation document. The current implementation scope and limitations are documented in `PROJECT_SCOPE_AND_DECISIONS.md` and `IMPLEMENTATION_STATUS.md`.

# NarxRadar AI — Phase 1: Frontend Foundation

> **Environment Note:** Direct local filesystem and shell execution tools are not attached in this session. Below is the complete, production-ready, zero-placeholder implementation for `NarxRadar-AI/` with exact repository paths, ready to apply directly to your monorepo, followed by the local verification commands and the 8-part architectural report.

---

## 1. Repository & Architecture Overview

```text
NarxRadar-AI/
├── .gitignore
├── README.md
├── frontend/
│   ├── shared/
│   │   └── styles/
│   │       ├── _tokens.scss
│   │       ├── _mixins.scss
│   │       ├── _root.scss
│   │       └── _reset.scss
│   ├── public-web/
│   │   ├── .env.example
│   │   ├── eslint.config.js
│   │   ├── index.html
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── tsconfig.app.json
│   │   ├── tsconfig.node.json
│   │   ├── vite.config.ts
│   │   └── src/
│   │       ├── app/
│   │       │   ├── App.tsx
│   │       │   └── AppProviders.tsx
│   │       ├── assets/
│   │       │   └── BrandMark.tsx
│   │       ├── components/
│   │       │   ├── Badge/
│   │       │   │   ├── Badge.scss
│   │       │   │   └── Badge.tsx
│   │       │   ├── Button/
│   │       │   │   ├── Button.scss
│   │       │   │   └── Button.tsx
│   │       │   ├── Card/
│   │       │   │   ├── Card.scss
│   │       │   │   └── Card.tsx
│   │       │   ├── Container/
│   │       │   │   ├── Container.scss
│   │       │   │   └── Container.tsx
│   │       │   ├── Input/
│   │       │   │   ├── Input.scss
│   │       │   │   └── Input.tsx
│   │       │   └── index.ts
│   │       ├── features/
│   │       │   └── index.ts
│   │       ├── hooks/
│   │       │   ├── index.ts
│   │       │   ├── useDebounce.ts
│   │       │   ├── useDocumentTitle.ts
│   │       │   └── useMediaQuery.ts
│   │       ├── layouts/
│   │       │   ├── PublicLayout.scss
│   │       │   └── PublicLayout.tsx
│   │       ├── pages/
│   │       │   ├── HomePage.scss
│   │       │   ├── HomePage.tsx
│   │       │   ├── NotFoundPage.scss
│   │       │   └── NotFoundPage.tsx
│   │       ├── routes/
│   │       │   ├── AppRouter.tsx
│   │       │   └── paths.ts
│   │       ├── services/
│   │       │   ├── httpClient.ts
│   │       │   └── queryClient.ts
│   │       ├── stores/
│   │       │   └── uiStore.ts
│   │       ├── styles/
│   │       │   ├── _index.scss
│   │       │   └── main.scss
│   │       ├── types/
│   │       │   ├── api.ts
│   │       │   ├── common.ts
│   │       │   └── env.d.ts
│   │       └── main.tsx
│   └── admin-web/
│       ├── .env.example
│       ├── eslint.config.js
│       ├── index.html
│       ├── package.json
│       ├── tsconfig.json
│       ├── tsconfig.app.json
│       ├── tsconfig.node.json
│       ├── vite.config.ts
│       └── src/
│           ├── app/
│           │   ├── App.tsx
│           │   └── AppProviders.tsx
│           ├── assets/
│           │   └── BrandMark.tsx
│           ├── components/
│           │   ├── Badge/
│           │   │   ├── Badge.scss
│           │   │   └── Badge.tsx
│           │   ├── Button/
│           │   │   ├── Button.scss
│           │   │   └── Button.tsx
│           │   ├── Card/
│           │   │   ├── Card.scss
│           │   │   └── Card.tsx
│           │   ├── Container/
│           │   │   ├── Container.scss
│           │   │   └── Container.tsx
│           │   ├── Input/
│           │   │   ├── Input.scss
│           │   │   └── Input.tsx
│           │   └── index.ts
│           ├── features/
│           │   └── index.ts
│           ├── hooks/
│           │   ├── index.ts
│           │   ├── useDebounce.ts
│           │   ├── useDocumentTitle.ts
│           │   └── useMediaQuery.ts
│           ├── layouts/
│           │   ├── AdminLayout.scss
│           │   └── AdminLayout.tsx
│           ├── pages/
│           │   ├── DashboardPage.scss
│           │   ├── DashboardPage.tsx
│           │   ├── NotFoundPage.scss
│           │   └── NotFoundPage.tsx
│           ├── routes/
│           │   ├── AppRouter.tsx
│           │   └── paths.ts
│           ├── services/
│           │   ├── httpClient.ts
│           │   └── queryClient.ts
│           ├── stores/
│           │   └── adminUiStore.ts
│           ├── styles/
│           │   ├── _index.scss
│           │   └── main.scss
│           ├── types/
│           │   ├── api.ts
│           │   ├── common.ts
│           │   └── env.d.ts
│           └── main.tsx
├── backend/
├── docs/
└── infrastructure/
```

---

## 2. Root Monorepo Files

### `NarxRadar-AI/.gitignore`

```gitignore
# Dependencies
node_modules/
.pnp
.pnp.js
.pnpm-store/

# Production builds & caches
dist/
dist-ssr/
build/
.vite/
*.tsbuildinfo
.eslintcache

# Environment & local secrets
.env
.env.local
.env.development.local
.env.test.local
.env.production.local
*.pem
*.key
*.crt
secrets/

# Logs
logs/
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*

# Editor & OS files
.vscode/*
!.vscode/extensions.json
!.vscode/settings.json
.idea/
*.swp
*.swo
.DS_Store
Thumbs.db
```

### `NarxRadar-AI/README.md`

```markdown
# NarxRadar AI

**NarxRadar AI** is a price intelligence, market monitoring, and comparison platform built for Uzbekistan's e-commerce and retail ecosystem.

## Repository Structure

```text
NarxRadar-AI/
├── frontend/
│   ├── shared/         # Shared SCSS design tokens, mixins, and reset primitives
│   ├── public-web/     # Consumer price comparison & market intelligence web app
│   └── admin-web/      # Operations, catalog moderation, and merchant governance portal
├── backend/            # Backend services
├── docs/               # Architecture & product documentation
└── infrastructure/     # Deployment & infrastructure definitions
```

## Prerequisites

- **Node.js**: `>= 20.19.0` (LTS recommended: Node 22+)
- **npm**: `>= 10.0.0`

## Frontend Setup & Development

Both `public-web` and `admin-web` share a unified SCSS design token layer (`frontend/shared/styles`) while remaining independently installable and runnable.

### 1. Public Web (`frontend/public-web`)

```bash
cd frontend/public-web
cp .env.example .env
npm install
npm run dev
```

- Default local URL: `http://localhost:5173`

### 2. Admin Web (`frontend/admin-web`)

```bash
cd frontend/admin-web
cp .env.example .env
npm install
npm run dev
```

- Default local URL: `http://localhost:5174`

## Available Scripts (Both Frontend Applications)

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Vite development server with HMR |
| `npm run typecheck` | Runs strict TypeScript compiler checks (`tsc --noEmit`) |
| `npm run lint` | Runs ESLint across all TypeScript/TSX source files |
| `npm run build` | Verifies types and builds optimized production bundle into `dist/` |
| `npm run preview` | Serves the production build locally for inspection |
```

---

## 3. Shared Design System (`frontend/shared/styles/`)

All color tokens, typography scales, spacing steps, radii, elevation rules, breakpoints, and accessibility focus states are defined once in `frontend/shared/styles/` and consumed by both `public-web` and `admin-web` via Vite's Dart Sass `loadPaths` configuration.

### `NarxRadar-AI/frontend/shared/styles/_tokens.scss`

```scss
// =============================================================================
// NarxRadar AI — Canonical Design Tokens (Light Theme)
// Single source of truth shared across Public Web and Admin Web.
// =============================================================================

// 1. Core Brand & Semantic Palette
$color-primary: #024323;
$color-primary-hover: #03582e;
$color-primary-active: #012e18;
$color-primary-tint: #eef5f1;

$color-secondary: #0da85d;
$color-secondary-hover: #0b9150;
$color-secondary-tint: #eaf8f1;

$color-accent: #43c40f;
$color-accent-tint: #effbe9;

$color-soft-sage: #b3c5bb;
$color-soft-sage-muted: #d5e0da;

$color-white: #fefefe;
$color-surface-subtle: #f7f8f7;
$color-surface-muted: #f1f3f2;
$color-light-gray: #e0dede;

$color-error: #c60f0e;
$color-error-hover: #a50c0b;
$color-error-tint: #fdf0f0;

$color-text-main: #171717;
$color-text-secondary: #454a47;
$color-text-muted: #686f6b;
$color-text-inverse: #fefefe;

// 2. Typography
$font-family-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
$font-family-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;

$font-size-xs: 0.75rem;     // 12px
$font-size-sm: 0.875rem;    // 14px
$font-size-md: 1rem;        // 16px
$font-size-lg: 1.125rem;    // 18px
$font-size-xl: 1.375rem;    // 22px
$font-size-2xl: 1.75rem;    // 28px
$font-size-3xl: 2.25rem;    // 36px

$font-weight-regular: 400;
$font-weight-medium: 500;
$font-weight-semibold: 600;
$font-weight-bold: 700;

$line-height-tight: 1.2;
$line-height-snug: 1.35;
$line-height-normal: 1.5;
$line-height-relaxed: 1.65;

// 3. Spacing Scale (4px base unit)
$space-0: 0;
$space-1: 0.25rem;   // 4px
$space-2: 0.5rem;    // 8px
$space-3: 0.75rem;   // 12px
$space-4: 1rem;      // 16px
$space-5: 1.25rem;   // 20px
$space-6: 1.5rem;    // 24px
$space-8: 2rem;      // 32px
$space-10: 2.5rem;   // 40px
$space-12: 3rem;     // 48px
$space-16: 4rem;     // 64px

// 4. Border Radii
$radius-sm: 0.375rem;  // 6px
$radius-md: 0.5rem;    // 8px
$radius-lg: 0.75rem;   // 12px
$radius-xl: 1rem;      // 16px
$radius-pill: 9999px;

// 5. Borders & Subtle Fintech Elevation
$border-width-thin: 1px;
$border-width-medium: 2px;

$shadow-xs: 0 1px 2px rgba(23, 23, 23, 0.05);
$shadow-sm: 0 2px 6px rgba(2, 67, 35, 0.06), 0 1px 2px rgba(23, 23, 23, 0.04);
$shadow-md: 0 8px 20px rgba(2, 67, 35, 0.08), 0 2px 6px rgba(23, 23, 23, 0.04);

// 6. Layout Dimensions & Breakpoints
$container-sm: 640px;
$container-md: 960px;
$container-lg: 1200px;
$container-xl: 1360px;

$breakpoint-sm: 640px;
$breakpoint-md: 768px;
$breakpoint-lg: 1024px;
$breakpoint-xl: 1280px;

$header-height-public: 68px;
$header-height-admin: 60px;
$sidebar-width-admin: 260px;
$sidebar-width-admin-collapsed: 76px;

// 7. Z-Index Scale
$z-base: 1;
$z-sticky: 100;
$z-drawer: 200;
$z-modal: 300;
$z-toast: 400;

// 8. Motion (restrained, functional transitions)
$transition-fast: 140ms cubic-bezier(0.2, 0, 0, 1);
$transition-base: 200ms cubic-bezier(0.2, 0, 0, 1);
```

### `NarxRadar-AI/frontend/shared/styles/_mixins.scss`

```scss
@use 'tokens' as *;

// Keyboard-accessible focus ring meeting WCAG 2.2 focus visibility guidelines
@mixin focus-ring($color: $color-secondary) {
  &:focus-visible {
    outline: $border-width-medium solid $color;
    outline-offset: 2px;
  }
}

// Responsive mobile-first breakpoint helper
@mixin respond-above($breakpoint) {
  @media (min-width: $breakpoint) {
    @content;
  }
}

@mixin respond-below($breakpoint) {
  @media (max-width: ($breakpoint - 0.02px)) {
    @content;
  }
}

// Tabular numeric alignment for prices (UZS), percentages, and SKU metrics
@mixin tabular-nums {
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1;
}

// Screen-reader-only utility
@mixin visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
```

### `NarxRadar-AI/frontend/shared/styles/_root.scss`

```scss
@use 'tokens' as *;

:root {
  color-scheme: light;

  --nr-color-primary: #{$color-primary};
  --nr-color-primary-hover: #{$color-primary-hover};
  --nr-color-primary-tint: #{$color-primary-tint};
  --nr-color-secondary: #{$color-secondary};
  --nr-color-secondary-tint: #{$color-secondary-tint};
  --nr-color-accent: #{$color-accent};
  --nr-color-soft-sage: #{$color-soft-sage};
  --nr-color-white: #{$color-white};
  --nr-color-surface-subtle: #{$color-surface-subtle};
  --nr-color-light-gray: #{$color-light-gray};
  --nr-color-error: #{$color-error};
  --nr-color-text-main: #{$color-text-main};
  --nr-color-text-secondary: #{$color-text-secondary};
  --nr-color-text-muted: #{$color-text-muted};

  --nr-font-sans: #{$font-family-sans};
  --nr-font-mono: #{$font-family-mono};

  --nr-radius-sm: #{$radius-sm};
  --nr-radius-md: #{$radius-md};
  --nr-radius-lg: #{$radius-lg};
}
```

### `NarxRadar-AI/frontend/shared/styles/_reset.scss`

```scss
@use 'tokens' as *;
@use 'mixins' as *;

*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  font-size: 16px;
  -webkit-text-size-adjust: 100%;
  scroll-behavior: smooth;
}

body {
  margin: 0;
  min-height: 100vh;
  background-color: $color-surface-subtle;
  color: $color-text-main;
  font-family: $font-family-sans;
  font-size: $font-size-md;
  font-weight: $font-weight-regular;
  line-height: $line-height-normal;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

#root {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

h1,
h2,
h3,
h4,
h5,
h6,
p {
  margin: 0;
}

ul,
ol {
  margin: 0;
  padding: 0;
  list-style: none;
}

a {
  color: inherit;
  text-decoration: none;
  @include focus-ring;
}

button,
input,
select,
textarea {
  font: inherit;
  color: inherit;
}

button {
  cursor: pointer;
}

img,
svg {
  display: block;
  max-width: 100%;
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

## 4. Application 1: `frontend/public-web/`

### `NarxRadar-AI/frontend/public-web/package.json`

```json
{
  "name": "@narxradar/public-web",
  "private": true,
  "version": "0.1.0",
  "description": "NarxRadar AI — Public Price Intelligence & Comparison Web Application",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "typecheck": "tsc -b --noEmit",
    "lint": "eslint .",
    "build": "tsc -b && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@tanstack/react-query": "^5.76.0",
    "axios": "^1.21.1",
    "lucide-react": "^0.511.0",
    "react": "^19.1.0",
    "react-dom": "^19.1.0",
    "react-router-dom": "^7.6.0",
    "zustand": "^5.0.5"
  },
  "devDependencies": {
    "@eslint/js": "^9.27.0",
    "@types/node": "^22.15.21",
    "@types/react": "^19.1.5",
    "@types/react-dom": "^19.1.5",
    "@vitejs/plugin-react": "^4.5.0",
    "eslint": "^9.27.0",
    "eslint-plugin-react-hooks": "^5.2.0",
    "eslint-plugin-react-refresh": "^0.4.20",
    "globals": "^16.1.0",
    "sass": "^1.89.0",
    "typescript": "~5.8.3",
    "typescript-eslint": "^8.32.1",
    "vite": "^6.3.5"
  }
}
```

### `NarxRadar-AI/frontend/public-web/.env.example`

```env
VITE_APP_NAME=NarxRadar AI
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_DEFAULT_LOCALE=uz
```

### `NarxRadar-AI/frontend/public-web/index.html`

```html
<!doctype html>
<html lang="uz">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta
      name="description"
      content="NarxRadar AI — O'zbekiston bozoridagi narxlar tahlili va taqqoslash platformasi"
    />
    <meta name="theme-color" content="#024323" />
    <title>NarxRadar AI — Price Intelligence Platform</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

### `NarxRadar-AI/frontend/public-web/vite.config.ts`

```ts
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@shared-styles': path.resolve(__dirname, '../shared/styles'),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        loadPaths: [
          path.resolve(__dirname, './src/styles'),
          path.resolve(__dirname, '../shared/styles'),
        ],
      },
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    host: true,
  },
  preview: {
    port: 4173,
    strictPort: true,
  },
});
```

### `NarxRadar-AI/frontend/public-web/tsconfig.json`

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

### `NarxRadar-AI/frontend/public-web/tsconfig.app.json`

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,

    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",

    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "forceConsistentCasingInFileNames": true,

    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"]
}
```

### `NarxRadar-AI/frontend/public-web/tsconfig.node.json`

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "target": "ES2022",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,

    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,

    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["vite.config.ts"]
}
```

### `NarxRadar-AI/frontend/public-web/eslint.config.js`

```js
import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'node_modules'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.strictTypeChecked],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
      parserOptions: {
        project: ['./tsconfig.app.json', './tsconfig.node.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
);
```

### `NarxRadar-AI/frontend/public-web/src/styles/_index.scss`

```scss
// Forwards the canonical shared design tokens and mixins without duplicating definitions
@forward 'tokens';
@forward 'mixins';
```

### `NarxRadar-AI/frontend/public-web/src/styles/main.scss`

```scss
@use 'root';
@use 'reset';
@use 'index' as *;

.nr-sr-only {
  @include visually-hidden;
}

.nr-mono {
  font-family: $font-family-mono;
  @include tabular-nums;
}
```

### `NarxRadar-AI/frontend/public-web/src/types/env.d.ts`

```ts
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME?: string;
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_DEFAULT_LOCALE?: 'uz' | 'ru' | 'en';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

### `NarxRadar-AI/frontend/public-web/src/types/common.ts`

```ts
export type SupportedLocale = 'uz' | 'ru' | 'en';

export type ComponentSize = 'sm' | 'md' | 'lg';

export type SemanticVariant = 'primary' | 'secondary' | 'accent' | 'neutral' | 'error';
```

### `NarxRadar-AI/frontend/public-web/src/types/api.ts`

```ts
export interface ApiError {
  status: number;
  code: string;
  message: string;
  details?: Record<string, string[]>;
}

export interface PaginatedResponse<TItem> {
  items: TItem[];
  total: number;
  page: number;
  pageSize: number;
}
```

### `NarxRadar-AI/frontend/public-web/src/services/httpClient.ts`

```ts
import axios, { type AxiosError, type AxiosInstance } from 'axios';
import type { ApiError } from '@/types/api';

interface RawErrorPayload {
  code?: string;
  message?: string;
  detail?: string;
  details?: Record<string, string[]>;
}

function normalizeAxiosError(error: AxiosError<RawErrorPayload>): ApiError {
  const status = error.response?.status ?? 0;
  const payload = error.response?.data;

  const baseError: ApiError = {
    status,
    code: payload?.code ?? (status === 0 ? 'NETWORK_ERROR' : `HTTP_${String(status)}`),
    message:
      payload?.message ??
      payload?.detail ??
      error.message ??
      'An unexpected network error occurred.',
  };

  if (payload?.details) {
    baseError.details = payload.details;
  }

  return baseError;
}

export const httpClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'X-Client-App': 'public-web',
  },
});

httpClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError<RawErrorPayload>(error)) {
      return Promise.reject(new Error(normalizeAxiosError(error).message, { cause: normalizeAxiosError(error) }));
    }
    return Promise.reject(
      error instanceof Error ? error : new Error('Unknown HTTP client failure'),
    );
  },
);
```

### `NarxRadar-AI/frontend/public-web/src/services/queryClient.ts`

```ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 300_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
```

### `NarxRadar-AI/frontend/public-web/src/stores/uiStore.ts`

```ts
import { create } from 'zustand';
import type { SupportedLocale } from '@/types/common';

interface PublicUiState {
  locale: SupportedLocale;
  isMobileNavOpen: boolean;
  setLocale: (locale: SupportedLocale) => void;
  toggleMobileNav: () => void;
  closeMobileNav: () => void;
}

const initialLocale: SupportedLocale =
  import.meta.env.VITE_DEFAULT_LOCALE === 'ru' || import.meta.env.VITE_DEFAULT_LOCALE === 'en'
    ? import.meta.env.VITE_DEFAULT_LOCALE
    : 'uz';

export const usePublicUiStore = create<PublicUiState>((set) => ({
  locale: initialLocale,
  isMobileNavOpen: false,
  setLocale: (locale) => {
    set({ locale });
  },
  toggleMobileNav: () => {
    set((state) => ({ isMobileNavOpen: !state.isMobileNavOpen }));
  },
  closeMobileNav: () => {
    set({ isMobileNavOpen: false });
  },
}));
```

### `NarxRadar-AI/frontend/public-web/src/hooks/useDocumentTitle.ts`

```ts
import { useEffect } from 'react';

export function useDocumentTitle(title: string): void {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title;
    return () => {
      document.title = previousTitle;
    };
  }, [title]);
}
```

### `NarxRadar-AI/frontend/public-web/src/hooks/useMediaQuery.ts`

```ts
import { useEffect, useState } from 'react';

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() => {
    if (typeof window === 'undefined') {
      return false;
    }
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    const mediaQueryList = window.matchMedia(query);
    const handleChange = (event: MediaQueryListEvent): void => {
      setMatches(event.matches);
    };

    setMatches(mediaQueryList.matches);
    mediaQueryList.addEventListener('change', handleChange);

    return () => {
      mediaQueryList.removeEventListener('change', handleChange);
    };
  }, [query]);

  return matches;
}
```

### `NarxRadar-AI/frontend/public-web/src/hooks/useDebounce.ts`

```ts
import { useEffect, useState } from 'react';

export function useDebounce<TValue>(value: TValue, delayMs = 300): TValue {
  const [debouncedValue, setDebouncedValue] = useState<TValue>(value);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [value, delayMs]);

  return debouncedValue;
}
```

### `NarxRadar-AI/frontend/public-web/src/hooks/index.ts`

```ts
export { useDebounce } from './useDebounce';
export { useDocumentTitle } from './useDocumentTitle';
export { useMediaQuery } from './useMediaQuery';
```

### `NarxRadar-AI/frontend/public-web/src/assets/BrandMark.tsx`

```tsx
import type { ReactElement } from 'react';

interface BrandMarkProps {
  size?: number;
}

export function BrandMark({ size = 32 }: BrandMarkProps): ReactElement {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#024323" />
      <circle cx="16" cy="16" r="9.5" stroke="#B3C5BB" strokeWidth="1.75" />
      <circle cx="16" cy="16" r="4.5" stroke="#0DA85D" strokeWidth="1.75" />
      <path
        d="M16 16L22.5 9.5"
        stroke="#43C40F"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
      <circle cx="22.5" cy="9.5" r="2" fill="#43C40F" />
    </svg>
  );
}
```

### `NarxRadar-AI/frontend/public-web/src/components/Button/Button.scss`

```scss
@use 'index' as *;

.nr-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: $space-2;
  border-radius: $radius-md;
  border: $border-width-thin solid transparent;
  font-weight: $font-weight-semibold;
  line-height: 1;
  white-space: nowrap;
  transition:
    background-color $transition-fast,
    border-color $transition-fast,
    color $transition-fast,
    box-shadow $transition-fast;
  @include focus-ring;

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  &--sm {
    height: 34px;
    padding: 0 $space-3;
    font-size: $font-size-xs;
  }

  &--md {
    height: 40px;
    padding: 0 $space-4;
    font-size: $font-size-sm;
  }

  &--lg {
    height: 46px;
    padding: 0 $space-6;
    font-size: $font-size-md;
  }

  &--full {
    width: 100%;
  }

  &--primary {
    background-color: $color-primary;
    color: $color-white;
    box-shadow: $shadow-xs;

    &:hover:not(:disabled) {
      background-color: $color-primary-hover;
    }

    &:active:not(:disabled) {
      background-color: $color-primary-active;
    }
  }

  &--secondary {
    background-color: $color-secondary;
    color: $color-white;
    box-shadow: $shadow-xs;

    &:hover:not(:disabled) {
      background-color: $color-secondary-hover;
    }
  }

  &--outline {
    background-color: $color-white;
    border-color: $color-light-gray;
    color: $color-text-main;

    &:hover:not(:disabled) {
      border-color: $color-primary;
      background-color: $color-primary-tint;
      color: $color-primary;
    }
  }

  &--ghost {
    background-color: transparent;
    color: $color-text-secondary;

    &:hover:not(:disabled) {
      background-color: $color-surface-muted;
      color: $color-text-main;
    }
  }

  &--danger {
    background-color: $color-error;
    color: $color-white;

    &:hover:not(:disabled) {
      background-color: $color-error-hover;
    }
  }

  &__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
}
```

### `NarxRadar-AI/frontend/public-web/src/components/Button/Button.tsx`

```tsx
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import type { ComponentSize } from '@/types/common';
import './Button.scss';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ComponentSize;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    leftIcon,
    rightIcon,
    isLoading = false,
    disabled = false,
    className = '',
    type = 'button',
    children,
    ...rest
  },
  ref,
) {
  const classes = [
    'nr-btn',
    `nr-btn--${variant}`,
    `nr-btn--${size}`,
    fullWidth ? 'nr-btn--full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      ref={ref}
      type={type}
      className={classes}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...rest}
    >
      {leftIcon ? <span className="nr-btn__icon">{leftIcon}</span> : null}
      <span>{isLoading ? 'Loading...' : children}</span>
      {rightIcon ? <span className="nr-btn__icon">{rightIcon}</span> : null}
    </button>
  );
});
```

### `NarxRadar-AI/frontend/public-web/src/components/Input/Input.scss`

```scss
@use 'index' as *;

.nr-field {
  display: flex;
  flex-direction: column;
  gap: $space-2;
  width: 100%;

  &__label {
    font-size: $font-size-sm;
    font-weight: $font-weight-medium;
    color: $color-text-main;
  }

  &__control {
    position: relative;
    display: flex;
    align-items: center;
    background-color: $color-white;
    border: $border-width-thin solid $color-light-gray;
    border-radius: $radius-md;
    transition:
      border-color $transition-fast,
      box-shadow $transition-fast;

    &:hover:not(.nr-field__control--disabled) {
      border-color: $color-soft-sage;
    }

    &:focus-within {
      border-color: $color-primary;
      box-shadow: 0 0 0 3px $color-primary-tint;
    }

    &--error {
      border-color: $color-error;

      &:focus-within {
        border-color: $color-error;
        box-shadow: 0 0 0 3px $color-error-tint;
      }
    }

    &--disabled {
      background-color: $color-surface-muted;
      opacity: 0.7;
    }
  }

  &__icon {
    display: inline-flex;
    align-items: center;
    padding-left: $space-3;
    color: $color-text-muted;
    pointer-events: none;
  }

  &__input {
    width: 100%;
    height: 40px;
    padding: 0 $space-3;
    border: 0;
    background: transparent;
    font-size: $font-size-sm;
    color: $color-text-main;

    &::placeholder {
      color: $color-text-muted;
    }

    &:focus {
      outline: none;
    }

    &:disabled {
      cursor: not-allowed;
    }
  }

  &__addon {
    display: inline-flex;
    align-items: center;
    padding-right: $space-2;
  }

  &__hint {
    font-size: $font-size-xs;
    color: $color-text-muted;
  }

  &__error {
    font-size: $font-size-xs;
    font-weight: $font-weight-medium;
    color: $color-error;
  }
}
```

### `NarxRadar-AI/frontend/public-web/src/components/Input/Input.tsx`

```tsx
import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import './Input.scss';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightAddon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    hint,
    error,
    leftIcon,
    rightAddon,
    disabled = false,
    id,
    className = '',
    ...rest
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;

  const controlClasses = [
    'nr-field__control',
    error ? 'nr-field__control--error' : '',
    disabled ? 'nr-field__control--disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={['nr-field', className].filter(Boolean).join(' ')}>
      {label ? (
        <label className="nr-field__label" htmlFor={inputId}>
          {label}
        </label>
      ) : null}

      <div className={controlClasses}>
        {leftIcon ? <span className="nr-field__icon">{leftIcon}</span> : null}
        <input
          ref={ref}
          id={inputId}
          className="nr-field__input"
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error || hint ? messageId : undefined}
          {...rest}
        />
        {rightAddon ? <span className="nr-field__addon">{rightAddon}</span> : null}
      </div>

      {error ? (
        <p id={messageId} className="nr-field__error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="nr-field__hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
});
```

### `NarxRadar-AI/frontend/public-web/src/components/Card/Card.scss`

```scss
@use 'index' as *;

.nr-card {
  background-color: $color-white;
  border: $border-width-thin solid $color-light-gray;
  border-radius: $radius-lg;
  color: $color-text-main;

  &--default {
    box-shadow: $shadow-xs;
  }

  &--elevated {
    box-shadow: $shadow-sm;
  }

  &--subtle {
    background-color: $color-surface-subtle;
    border-color: $color-soft-sage-muted;
  }

  &--pad-none {
    padding: 0;
  }

  &--pad-sm {
    padding: $space-4;
  }

  &--pad-md {
    padding: $space-6;
  }

  &--pad-lg {
    padding: $space-8;
  }
}
```

### `NarxRadar-AI/frontend/public-web/src/components/Card/Card.tsx`

```tsx
import type { HTMLAttributes, ReactElement } from 'react';
import './Card.scss';

export type CardVariant = 'default' | 'elevated' | 'subtle';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: CardPadding;
}

export function Card({
  variant = 'default',
  padding = 'md',
  className = '',
  children,
  ...rest
}: CardProps): ReactElement {
  const classes = [
    'nr-card',
    `nr-card--${variant}`,
    `nr-card--pad-${padding}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}
```

### `NarxRadar-AI/frontend/public-web/src/components/Badge/Badge.scss`

```scss
@use 'index' as *;

.nr-badge {
  display: inline-flex;
  align-items: center;
  gap: $space-2;
  border-radius: $radius-pill;
  border: $border-width-thin solid transparent;
  font-weight: $font-weight-semibold;
  line-height: 1;
  white-space: nowrap;

  &--sm {
    padding: $space-1 $space-2;
    font-size: $font-size-xs;
  }

  &--md {
    padding: $space-2 $space-3;
    font-size: $font-size-xs;
  }

  &__dot {
    width: 6px;
    height: 6px;
    border-radius: $radius-pill;
    background-color: currentColor;
  }

  &--primary {
    background-color: $color-primary-tint;
    border-color: $color-soft-sage;
    color: $color-primary;
  }

  &--secondary {
    background-color: $color-secondary-tint;
    border-color: rgba(13, 168, 93, 0.3);
    color: $color-primary;
  }

  &--accent {
    background-color: $color-accent-tint;
    border-color: rgba(67, 196, 15, 0.35);
    color: $color-primary;
  }

  &--neutral {
    background-color: $color-surface-muted;
    border-color: $color-light-gray;
    color: $color-text-secondary;
  }

  &--error {
    background-color: $color-error-tint;
    border-color: rgba(198, 15, 14, 0.25);
    color: $color-error;
  }
}
```

### `NarxRadar-AI/frontend/public-web/src/components/Badge/Badge.tsx`

```tsx
import type { HTMLAttributes, ReactElement } from 'react';
import type { SemanticVariant } from '@/types/common';
import './Badge.scss';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: SemanticVariant;
  size?: 'sm' | 'md';
  showDot?: boolean;
}

export function Badge({
  variant = 'neutral',
  size = 'sm',
  showDot = false,
  className = '',
  children,
  ...rest
}: BadgeProps): ReactElement {
  const classes = ['nr-badge', `nr-badge--${variant}`, `nr-badge--${size}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes} {...rest}>
      {showDot ? <span className="nr-badge__dot" aria-hidden="true" /> : null}
      <span>{children}</span>
    </span>
  );
}
```

### `NarxRadar-AI/frontend/public-web/src/components/Container/Container.scss`

```scss
@use 'index' as *;

.nr-container {
  width: 100%;
  margin-inline: auto;
  padding-inline: $space-4;

  @include respond-above($breakpoint-md) {
    padding-inline: $space-6;
  }

  &--sm {
    max-width: $container-sm;
  }

  &--md {
    max-width: $container-md;
  }

  &--lg {
    max-width: $container-lg;
  }

  &--xl {
    max-width: $container-xl;
  }

  &--fluid {
    max-width: 100%;
  }
}
```

### `NarxRadar-AI/frontend/public-web/src/components/Container/Container.tsx`

```tsx
import type { HTMLAttributes, ReactElement } from 'react';
import './Container.scss';

export type ContainerSize = 'sm' | 'md' | 'lg' | 'xl' | 'fluid';

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: ContainerSize;
}

export function Container({
  size = 'xl',
  className = '',
  children,
  ...rest
}: ContainerProps): ReactElement {
  const classes = ['nr-container', `nr-container--${size}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}
```

### `NarxRadar-AI/frontend/public-web/src/components/index.ts`

```ts
export { Badge, type BadgeProps } from './Badge/Badge';
export { Button, type ButtonProps, type ButtonVariant } from './Button/Button';
export { Card, type CardPadding, type CardProps, type CardVariant } from './Card/Card';
export { Container, type ContainerProps, type ContainerSize } from './Container/Container';
export { Input, type InputProps } from './Input/Input';
```

### `NarxRadar-AI/frontend/public-web/src/features/index.ts`

```ts
// Domain feature module boundaries for NarxRadar AI Public Web.
// Feature modules (catalog, comparison, price-alerts, merchants) will be mounted here in Phase 2+.
export const PUBLIC_FEATURE_DOMAINS = [
  'catalog',
  'comparison',
  'price-alerts',
  'merchants',
] as const;

export type PublicFeatureDomain = (typeof PUBLIC_FEATURE_DOMAINS)[number];
```

### `NarxRadar-AI/frontend/public-web/src/layouts/PublicLayout.scss`

```scss
@use 'index' as *;

.nr-public-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: $color-surface-subtle;

  &__header {
    position: sticky;
    top: 0;
    z-index: $z-sticky;
    height: $header-height-public;
    background-color: $color-white;
    border-bottom: $border-width-thin solid $color-light-gray;
  }

  &__header-inner {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: $space-4;
  }

  &__brand {
    display: inline-flex;
    align-items: center;
    gap: $space-3;
  }

  &__brand-text {
    display: flex;
    flex-direction: column;
  }

  &__brand-name {
    font-size: $font-size-md;
    font-weight: $font-weight-bold;
    color: $color-primary;
    letter-spacing: -0.01em;
    line-height: $line-height-tight;
  }

  &__brand-tag {
    font-size: $font-size-xs;
    color: $color-text-muted;
  }

  &__actions {
    display: flex;
    align-items: center;
    gap: $space-3;
  }

  &__locale-group {
    display: inline-flex;
    padding: 2px;
    background-color: $color-surface-muted;
    border: $border-width-thin solid $color-light-gray;
    border-radius: $radius-md;
  }

  &__locale-btn {
    border: 0;
    background: transparent;
    padding: $space-1 $space-2;
    border-radius: $radius-sm;
    font-size: $font-size-xs;
    font-weight: $font-weight-semibold;
    color: $color-text-secondary;
    text-transform: uppercase;
    transition:
      background-color $transition-fast,
      color $transition-fast;
    @include focus-ring;

    &--active {
      background-color: $color-white;
      color: $color-primary;
      box-shadow: $shadow-xs;
    }
  }

  &__main {
    flex: 1;
    padding-block: $space-8;
  }

  &__footer {
    background-color: $color-white;
    border-top: $border-width-thin solid $color-light-gray;
    padding-block: $space-5;
    font-size: $font-size-xs;
    color: $color-text-muted;
  }

  &__footer-inner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: $space-3;
  }
}
```

### `NarxRadar-AI/frontend/public-web/src/layouts/PublicLayout.tsx`

```tsx
import type { ReactElement } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { BrandMark } from '@/assets/BrandMark';
import { Badge, Container } from '@/components';
import { ROUTE_PATHS } from '@/routes/paths';
import { usePublicUiStore } from '@/stores/uiStore';
import type { SupportedLocale } from '@/types/common';
import './PublicLayout.scss';

const LOCALES: readonly SupportedLocale[] = ['uz', 'ru', 'en'];

export function PublicLayout(): ReactElement {
  const locale = usePublicUiStore((state) => state.locale);
  const setLocale = usePublicUiStore((state) => state.setLocale);

  return (
    <div className="nr-public-layout">
      <header className="nr-public-layout__header">
        <Container className="nr-public-layout__header-inner">
          <Link to={ROUTE_PATHS.HOME} className="nr-public-layout__brand">
            <BrandMark size={34} />
            <span className="nr-public-layout__brand-text">
              <span className="nr-public-layout__brand-name">NarxRadar AI</span>
              <span className="nr-public-layout__brand-tag">Price Intelligence · UZ</span>
            </span>
          </Link>

          <div className="nr-public-layout__actions">
            <Badge variant="secondary" showDot>
              Phase 1 Foundation
            </Badge>

            <div className="nr-public-layout__locale-group" role="group" aria-label="Language selector">
              {LOCALES.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={[
                    'nr-public-layout__locale-btn',
                    locale === item ? 'nr-public-layout__locale-btn--active' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  aria-pressed={locale === item}
                  onClick={() => {
                    setLocale(item);
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </Container>
      </header>

      <main className="nr-public-layout__main">
        <Container>
          <Outlet />
        </Container>
      </main>

      <footer className="nr-public-layout__footer">
        <Container className="nr-public-layout__footer-inner">
          <span>© {new Date().getFullYear()} NarxRadar AI · Uzbekistan Market Intelligence</span>
          <span className="nr-mono">Currency: UZS · Active Locale: {locale.toUpperCase()}</span>
        </Container>
      </footer>
    </div>
  );
}
```

### `NarxRadar-AI/frontend/public-web/src/pages/HomePage.scss`

```scss
@use 'index' as *;

.nr-public-home {
  display: flex;
  flex-direction: column;
  gap: $space-6;

  &__hero {
    display: flex;
    flex-direction: column;
    gap: $space-4;
    border-left: 4px solid $color-primary;
  }

  &__eyebrow {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: $space-2;
  }

  &__title {
    font-size: $font-size-2xl;
    font-weight: $font-weight-bold;
    line-height: $line-height-tight;
    letter-spacing: -0.02em;
    color: $color-text-main;

    @include respond-above($breakpoint-md) {
      font-size: $font-size-3xl;
    }
  }

  &__subtitle {
    max-width: 68ch;
    font-size: $font-size-md;
    color: $color-text-secondary;
    line-height: $line-height-relaxed;
  }

  &__grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: $space-4;

    @include respond-above($breakpoint-md) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  &__card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: $space-3;
    margin-bottom: $space-3;
  }

  &__card-icon {
    width: 36px;
    height: 36px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: $radius-md;
    background-color: $color-primary-tint;
    color: $color-primary;
  }

  &__card-title {
    font-size: $font-size-md;
    font-weight: $font-weight-semibold;
    margin-bottom: $space-2;
  }

  &__card-desc {
    font-size: $font-size-sm;
    color: $color-text-secondary;
  }

  &__kit-row {
    display: grid;
    grid-template-columns: 1fr;
    gap: $space-4;
    align-items: end;

    @include respond-above($breakpoint-md) {
      grid-template-columns: minmax(0, 1fr) auto;
    }
  }

  &__kit-actions {
    display: flex;
    flex-wrap: wrap;
    gap: $space-2;
  }
}
```

### `NarxRadar-AI/frontend/public-web/src/pages/HomePage.tsx`

```tsx
import { useState, type ReactElement } from 'react';
import { Layers, Search, ShieldCheck, TrendingUp } from 'lucide-react';
import { Badge, Button, Card, Input } from '@/components';
import { useDocumentTitle } from '@/hooks';
import './HomePage.scss';

export function HomePage(): ReactElement {
  useDocumentTitle('NarxRadar AI — Frontend Foundation');
  const [sampleQuery, setSampleQuery] = useState('');

  return (
    <div className="nr-public-home">
      <Card variant="elevated" padding="lg" className="nr-public-home__hero">
        <div className="nr-public-home__eyebrow">
          <Badge variant="primary" showDot>
            Public Web Shell
          </Badge>
          <Badge variant="accent">Design Tokens Active</Badge>
        </div>

        <h1 className="nr-public-home__title">
          NarxRadar AI — Price Intelligence Foundation
        </h1>

        <p className="nr-public-home__subtitle">
          Architectural baseline for Uzbekistan&apos;s consumer price comparison and market
          analytics experience. Routing, state management, HTTP client boundaries, and shared
          SCSS tokens are initialized and ready for feature module integration.
        </p>
      </Card>

      <section className="nr-public-home__grid" aria-label="Architecture capabilities">
        <Card>
          <div className="nr-public-home__card-head">
            <span className="nr-public-home__card-icon">
              <Layers size={18} />
            </span>
            <Badge variant="secondary">SCSS System</Badge>
          </div>
          <h2 className="nr-public-home__card-title">Unified Design Tokens</h2>
          <p className="nr-public-home__card-desc">
            Single-source color, spacing, typography, and accessible focus primitives shared
            across Public Web and Admin Web.
          </p>
        </Card>

        <Card>
          <div className="nr-public-home__card-head">
            <span className="nr-public-home__card-icon">
              <TrendingUp size={18} />
            </span>
            <Badge variant="primary">Data Layer</Badge>
          </div>
          <h2 className="nr-public-home__card-title">TanStack Query + Axios</h2>
          <p className="nr-public-home__card-desc">
            Typed HTTP client and server-cache defaults configured via environment variables
            without coupled mock payloads.
          </p>
        </Card>

        <Card>
          <div className="nr-public-home__card-head">
            <span className="nr-public-home__card-icon">
              <ShieldCheck size={18} />
            </span>
            <Badge variant="neutral">Strict TS</Badge>
          </div>
          <h2 className="nr-public-home__card-title">Type-Safe Boundaries</h2>
          <p className="nr-public-home__card-desc">
            Strict TypeScript compiler flags, flat ESLint rules, and isolated feature folders
            prepared for Phase 2 product domains.
          </p>
        </Card>
      </section>

      <Card variant="subtle" padding="md">
        <div className="nr-public-home__kit-row">
          <Input
            label="UI Primitive Verification Input"
            placeholder="Inspect keyboard focus, border contrast, and spacing..."
            value={sampleQuery}
            onChange={(event) => {
              setSampleQuery(event.target.value);
            }}
            leftIcon={<Search size={16} />}
            hint="Interactive design-system check (no backend API call attached)."
          />
          <div className="nr-public-home__kit-actions">
            <Button variant="primary">Primary Action</Button>
            <Button variant="secondary">Secondary</Button>
            <Button
              variant="outline"
              onClick={() => {
                setSampleQuery('');
              }}
            >
              Reset
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
```

### `NarxRadar-AI/frontend/public-web/src/pages/NotFoundPage.scss`

```scss
@use 'index' as *;

.nr-not-found {
  max-width: 520px;
  margin: $space-12 auto;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-4;

  &__code {
    font-family: $font-family-mono;
    font-size: $font-size-2xl;
    font-weight: $font-weight-bold;
    color: $color-primary;
  }

  &__title {
    font-size: $font-size-xl;
    font-weight: $font-weight-semibold;
  }

  &__desc {
    font-size: $font-size-sm;
    color: $color-text-secondary;
  }
}
```

### `NarxRadar-AI/frontend/public-web/src/pages/NotFoundPage.tsx`

```tsx
import type { ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card } from '@/components';
import { useDocumentTitle } from '@/hooks';
import { ROUTE_PATHS } from '@/routes/paths';
import './NotFoundPage.scss';

export function NotFoundPage(): ReactElement {
  useDocumentTitle('404 — NarxRadar AI');
  const navigate = useNavigate();

  return (
    <Card padding="lg" className="nr-not-found">
      <span className="nr-not-found__code">404</span>
      <h1 className="nr-not-found__title">Page Not Found</h1>
      <p className="nr-not-found__desc">
        The requested route is not registered in the Public Web router configuration.
      </p>
      <Button
        variant="primary"
        onClick={() => {
          void navigate(ROUTE_PATHS.HOME);
        }}
      >
        Return to Foundation Home
      </Button>
    </Card>
  );
}
```

### `NarxRadar-AI/frontend/public-web/src/routes/paths.ts`

```ts
export const ROUTE_PATHS = {
  HOME: '/',
  NOT_FOUND: '*',
} as const;
```

### `NarxRadar-AI/frontend/public-web/src/routes/AppRouter.tsx`

```tsx
import type { ReactElement } from 'react';
import { Route, Routes } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ROUTE_PATHS } from '@/routes/paths';

export function AppRouter(): ReactElement {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path={ROUTE_PATHS.HOME} element={<HomePage />} />
        <Route path={ROUTE_PATHS.NOT_FOUND} element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
```

### `NarxRadar-AI/frontend/public-web/src/app/AppProviders.tsx`

```tsx
import type { ReactElement, ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { queryClient } from '@/services/queryClient';

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps): ReactElement {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{children}</BrowserRouter>
    </QueryClientProvider>
  );
}
```

### `NarxRadar-AI/frontend/public-web/src/app/App.tsx`

```tsx
import type { ReactElement } from 'react';
import { AppProviders } from '@/app/AppProviders';
import { AppRouter } from '@/routes/AppRouter';

export function App(): ReactElement {
  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  );
}
```

### `NarxRadar-AI/frontend/public-web/src/main.tsx`

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app/App';
import '@/styles/main.scss';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root container #root was not found in index.html');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

---

## 5. Application 2: `frontend/admin-web/`

`admin-web` consumes the exact same `frontend/shared/styles` token layer and reusable UI primitive architecture while implementing an operational sidebar + top-bar shell tailored for internal administration and merchant governance.

### `NarxRadar-AI/frontend/admin-web/package.json`

```json
{
  "name": "@narxradar/admin-web",
  "private": true,
  "version": "0.1.0",
  "description": "NarxRadar AI — Administrative Operations & Price Governance Console",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "typecheck": "tsc -b --noEmit",
    "lint": "eslint .",
    "build": "tsc -b && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@tanstack/react-query": "^5.76.0",
    "axios": "^1.21.1",
    "lucide-react": "^0.511.0",
    "react": "^19.1.0",
    "react-dom": "^19.1.0",
    "react-router-dom": "^7.6.0",
    "zustand": "^5.0.5"
  },
  "devDependencies": {
    "@eslint/js": "^9.27.0",
    "@types/node": "^22.15.21",
    "@types/react": "^19.1.5",
    "@types/react-dom": "^19.1.5",
    "@vitejs/plugin-react": "^4.5.0",
    "eslint": "^9.27.0",
    "eslint-plugin-react-hooks": "^5.2.0",
    "eslint-plugin-react-refresh": "^0.4.20",
    "globals": "^16.1.0",
    "sass": "^1.89.0",
    "typescript": "~5.8.3",
    "typescript-eslint": "^8.32.1",
    "vite": "^6.3.5"
  }
}
```

### `NarxRadar-AI/frontend/admin-web/.env.example`

```env
VITE_APP_NAME=NarxRadar AI Admin
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

### `NarxRadar-AI/frontend/admin-web/index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta
      name="description"
      content="NarxRadar AI — Operations, Catalog Governance & Merchant Intelligence Console"
    />
    <meta name="theme-color" content="#024323" />
    <title>NarxRadar AI — Admin Console</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

### `NarxRadar-AI/frontend/admin-web/vite.config.ts`

```ts
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@shared-styles': path.resolve(__dirname, '../shared/styles'),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        loadPaths: [
          path.resolve(__dirname, './src/styles'),
          path.resolve(__dirname, '../shared/styles'),
        ],
      },
    },
  },
  server: {
    port: 5174,
    strictPort: true,
    host: true,
  },
  preview: {
    port: 4174,
    strictPort: true,
  },
});
```

### `NarxRadar-AI/frontend/admin-web/tsconfig.json`

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

### `NarxRadar-AI/frontend/admin-web/tsconfig.app.json`

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,

    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",

    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "forceConsistentCasingInFileNames": true,

    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"]
}
```

### `NarxRadar-AI/frontend/admin-web/tsconfig.node.json`

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "target": "ES2022",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,

    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,

    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["vite.config.ts"]
}
```

### `NarxRadar-AI/frontend/admin-web/eslint.config.js`

```js
import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'node_modules'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.strictTypeChecked],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
      parserOptions: {
        project: ['./tsconfig.app.json', './tsconfig.node.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
);
```

### `NarxRadar-AI/frontend/admin-web/src/styles/_index.scss`

```scss
// Forwards the canonical shared design tokens and mixins without duplicating definitions
@forward 'tokens';
@forward 'mixins';
```

### `NarxRadar-AI/frontend/admin-web/src/styles/main.scss`

```scss
@use 'root';
@use 'reset';
@use 'index' as *;

.nr-sr-only {
  @include visually-hidden;
}

.nr-mono {
  font-family: $font-family-mono;
  @include tabular-nums;
}
```

### `NarxRadar-AI/frontend/admin-web/src/types/env.d.ts`

```ts
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME?: string;
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

### `NarxRadar-AI/frontend/admin-web/src/types/common.ts`

```ts
export type ComponentSize = 'sm' | 'md' | 'lg';

export type SemanticVariant = 'primary' | 'secondary' | 'accent' | 'neutral' | 'error';
```

### `NarxRadar-AI/frontend/admin-web/src/types/api.ts`

```ts
export interface ApiError {
  status: number;
  code: string;
  message: string;
  details?: Record<string, string[]>;
}

export interface PaginatedResponse<TItem> {
  items: TItem[];
  total: number;
  page: number;
  pageSize: number;
}
```

### `NarxRadar-AI/frontend/admin-web/src/services/httpClient.ts`

```ts
import axios, { type AxiosError, type AxiosInstance } from 'axios';
import type { ApiError } from '@/types/api';

interface RawErrorPayload {
  code?: string;
  message?: string;
  detail?: string;
  details?: Record<string, string[]>;
}

function normalizeAxiosError(error: AxiosError<RawErrorPayload>): ApiError {
  const status = error.response?.status ?? 0;
  const payload = error.response?.data;

  const normalized: ApiError = {
    status,
    code: payload?.code ?? (status === 0 ? 'NETWORK_ERROR' : `HTTP_${String(status)}`),
    message:
      payload?.message ??
      payload?.detail ??
      error.message ??
      'An unexpected network error occurred.',
  };

  if (payload?.details) {
    normalized.details = payload.details;
  }

  return normalized;
}

export const httpClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'X-Client-App': 'admin-web',
  },
});

httpClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError<RawErrorPayload>(error)) {
      const normalized = normalizeAxiosError(error);
      return Promise.reject(new Error(normalized.message, { cause: normalized }));
    }
    return Promise.reject(
      error instanceof Error ? error : new Error('Unknown HTTP client failure'),
    );
  },
);
```

### `NarxRadar-AI/frontend/admin-web/src/services/queryClient.ts`

```ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 300_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
```

### `NarxRadar-AI/frontend/admin-web/src/stores/adminUiStore.ts`

```ts
import { create } from 'zustand';

interface AdminUiState {
  isSidebarCollapsed: boolean;
  isMobileSidebarOpen: boolean;
  toggleSidebar: () => void;
  toggleMobileSidebar: () => void;
  closeMobileSidebar: () => void;
}

export const useAdminUiStore = create<AdminUiState>((set) => ({
  isSidebarCollapsed: false,
  isMobileSidebarOpen: false,
  toggleSidebar: () => {
    set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed }));
  },
  toggleMobileSidebar: () => {
    set((state) => ({ isMobileSidebarOpen: !state.isMobileSidebarOpen }));
  },
  closeMobileSidebar: () => {
    set({ isMobileSidebarOpen: false });
  },
}));
```

### `NarxRadar-AI/frontend/admin-web/src/hooks/useDocumentTitle.ts`

```ts
import { useEffect } from 'react';

export function useDocumentTitle(title: string): void {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title;
    return () => {
      document.title = previousTitle;
    };
  }, [title]);
}
```

### `NarxRadar-AI/frontend/admin-web/src/hooks/useMediaQuery.ts`

```ts
import { useEffect, useState } from 'react';

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() => {
    if (typeof window === 'undefined') {
      return false;
    }
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    const mediaQueryList = window.matchMedia(query);
    const handleChange = (event: MediaQueryListEvent): void => {
      setMatches(event.matches);
    };

    setMatches(mediaQueryList.matches);
    mediaQueryList.addEventListener('change', handleChange);

    return () => {
      mediaQueryList.removeEventListener('change', handleChange);
    };
  }, [query]);

  return matches;
}
```

### `NarxRadar-AI/frontend/admin-web/src/hooks/useDebounce.ts`

```ts
import { useEffect, useState } from 'react';

export function useDebounce<TValue>(value: TValue, delayMs = 300): TValue {
  const [debouncedValue, setDebouncedValue] = useState<TValue>(value);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [value, delayMs]);

  return debouncedValue;
}
```

### `NarxRadar-AI/frontend/admin-web/src/hooks/index.ts`

```ts
export { useDebounce } from './useDebounce';
export { useDocumentTitle } from './useDocumentTitle';
export { useMediaQuery } from './useMediaQuery';
```

### `NarxRadar-AI/frontend/admin-web/src/assets/BrandMark.tsx`

```tsx
import type { ReactElement } from 'react';

interface BrandMarkProps {
  size?: number;
}

export function BrandMark({ size = 32 }: BrandMarkProps): ReactElement {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#024323" />
      <circle cx="16" cy="16" r="9.5" stroke="#B3C5BB" strokeWidth="1.75" />
      <circle cx="16" cy="16" r="4.5" stroke="#0DA85D" strokeWidth="1.75" />
      <path
        d="M16 16L22.5 9.5"
        stroke="#43C40F"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
      <circle cx="22.5" cy="9.5" r="2" fill="#43C40F" />
    </svg>
  );
}
```

### `NarxRadar-AI/frontend/admin-web/src/components/Button/Button.scss`

```scss
@use 'index' as *;

.nr-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: $space-2;
  border-radius: $radius-md;
  border: $border-width-thin solid transparent;
  font-weight: $font-weight-semibold;
  line-height: 1;
  white-space: nowrap;
  transition:
    background-color $transition-fast,
    border-color $transition-fast,
    color $transition-fast,
    box-shadow $transition-fast;
  @include focus-ring;

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  &--sm {
    height: 34px;
    padding: 0 $space-3;
    font-size: $font-size-xs;
  }

  &--md {
    height: 40px;
    padding: 0 $space-4;
    font-size: $font-size-sm;
  }

  &--lg {
    height: 46px;
    padding: 0 $space-6;
    font-size: $font-size-md;
  }

  &--full {
    width: 100%;
  }

  &--primary {
    background-color: $color-primary;
    color: $color-white;
    box-shadow: $shadow-xs;

    &:hover:not(:disabled) {
      background-color: $color-primary-hover;
    }

    &:active:not(:disabled) {
      background-color: $color-primary-active;
    }
  }

  &--secondary {
    background-color: $color-secondary;
    color: $color-white;
    box-shadow: $shadow-xs;

    &:hover:not(:disabled) {
      background-color: $color-secondary-hover;
    }
  }

  &--outline {
    background-color: $color-white;
    border-color: $color-light-gray;
    color: $color-text-main;

    &:hover:not(:disabled) {
      border-color: $color-primary;
      background-color: $color-primary-tint;
      color: $color-primary;
    }
  }

  &--ghost {
    background-color: transparent;
    color: $color-text-secondary;

    &:hover:not(:disabled) {
      background-color: $color-surface-muted;
      color: $color-text-main;
    }
  }

  &--danger {
    background-color: $color-error;
    color: $color-white;

    &:hover:not(:disabled) {
      background-color: $color-error-hover;
    }
  }

  &__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
}
```

### `NarxRadar-AI/frontend/admin-web/src/components/Button/Button.tsx`

```tsx
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import type { ComponentSize } from '@/types/common';
import './Button.scss';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ComponentSize;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    leftIcon,
    rightIcon,
    isLoading = false,
    disabled = false,
    className = '',
    type = 'button',
    children,
    ...rest
  },
  ref,
) {
  const classes = [
    'nr-btn',
    `nr-btn--${variant}`,
    `nr-btn--${size}`,
    fullWidth ? 'nr-btn--full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      ref={ref}
      type={type}
      className={classes}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...rest}
    >
      {leftIcon ? <span className="nr-btn__icon">{leftIcon}</span> : null}
      <span>{isLoading ? 'Loading...' : children}</span>
      {rightIcon ? <span className="nr-btn__icon">{rightIcon}</span> : null}
    </button>
  );
});
```

### `NarxRadar-AI/frontend/admin-web/src/components/Input/Input.scss`

```scss
@use 'index' as *;

.nr-field {
  display: flex;
  flex-direction: column;
  gap: $space-2;
  width: 100%;

  &__label {
    font-size: $font-size-sm;
    font-weight: $font-weight-medium;
    color: $color-text-main;
  }

  &__control {
    position: relative;
    display: flex;
    align-items: center;
    background-color: $color-white;
    border: $border-width-thin solid $color-light-gray;
    border-radius: $radius-md;
    transition:
      border-color $transition-fast,
      box-shadow $transition-fast;

    &:hover:not(.nr-field__control--disabled) {
      border-color: $color-soft-sage;
    }

    &:focus-within {
      border-color: $color-primary;
      box-shadow: 0 0 0 3px $color-primary-tint;
    }

    &--error {
      border-color: $color-error;

      &:focus-within {
        border-color: $color-error;
        box-shadow: 0 0 0 3px $color-error-tint;
      }
    }

    &--disabled {
      background-color: $color-surface-muted;
      opacity: 0.7;
    }
  }

  &__icon {
    display: inline-flex;
    align-items: center;
    padding-left: $space-3;
    color: $color-text-muted;
    pointer-events: none;
  }

  &__input {
    width: 100%;
    height: 40px;
    padding: 0 $space-3;
    border: 0;
    background: transparent;
    font-size: $font-size-sm;
    color: $color-text-main;

    &::placeholder {
      color: $color-text-muted;
    }

    &:focus {
      outline: none;
    }

    &:disabled {
      cursor: not-allowed;
    }
  }

  &__addon {
    display: inline-flex;
    align-items: center;
    padding-right: $space-2;
  }

  &__hint {
    font-size: $font-size-xs;
    color: $color-text-muted;
  }

  &__error {
    font-size: $font-size-xs;
    font-weight: $font-weight-medium;
    color: $color-error;
  }
}
```

### `NarxRadar-AI/frontend/admin-web/src/components/Input/Input.tsx`

```tsx
import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import './Input.scss';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightAddon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    hint,
    error,
    leftIcon,
    rightAddon,
    disabled = false,
    id,
    className = '',
    ...rest
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;

  const controlClasses = [
    'nr-field__control',
    error ? 'nr-field__control--error' : '',
    disabled ? 'nr-field__control--disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={['nr-field', className].filter(Boolean).join(' ')}>
      {label ? (
        <label className="nr-field__label" htmlFor={inputId}>
          {label}
        </label>
      ) : null}

      <div className={controlClasses}>
        {leftIcon ? <span className="nr-field__icon">{leftIcon}</span> : null}
        <input
          ref={ref}
          id={inputId}
          className="nr-field__input"
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error || hint ? messageId : undefined}
          {...rest}
        />
        {rightAddon ? <span className="nr-field__addon">{rightAddon}</span> : null}
      </div>

      {error ? (
        <p id={messageId} className="nr-field__error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="nr-field__hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
});
```

### `NarxRadar-AI/frontend/admin-web/src/components/Card/Card.scss`

```scss
@use 'index' as *;

.nr-card {
  background-color: $color-white;
  border: $border-width-thin solid $color-light-gray;
  border-radius: $radius-lg;
  color: $color-text-main;

  &--default {
    box-shadow: $shadow-xs;
  }

  &--elevated {
    box-shadow: $shadow-sm;
  }

  &--subtle {
    background-color: $color-surface-subtle;
    border-color: $color-soft-sage-muted;
  }

  &--pad-none {
    padding: 0;
  }

  &--pad-sm {
    padding: $space-4;
  }

  &--pad-md {
    padding: $space-6;
  }

  &--pad-lg {
    padding: $space-8;
  }
}
```

### `NarxRadar-AI/frontend/admin-web/src/components/Card/Card.tsx`

```tsx
import type { HTMLAttributes, ReactElement } from 'react';
import './Card.scss';

export type CardVariant = 'default' | 'elevated' | 'subtle';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: CardPadding;
}

export function Card({
  variant = 'default',
  padding = 'md',
  className = '',
  children,
  ...rest
}: CardProps): ReactElement {
  const classes = [
    'nr-card',
    `nr-card--${variant}`,
    `nr-card--pad-${padding}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}
```

### `NarxRadar-AI/frontend/admin-web/src/components/Badge/Badge.scss`

```scss
@use 'index' as *;

.nr-badge {
  display: inline-flex;
  align-items: center;
  gap: $space-2;
  border-radius: $radius-pill;
  border: $border-width-thin solid transparent;
  font-weight: $font-weight-semibold;
  line-height: 1;
  white-space: nowrap;

  &--sm {
    padding: $space-1 $space-2;
    font-size: $font-size-xs;
  }

  &--md {
    padding: $space-2 $space-3;
    font-size: $font-size-xs;
  }

  &__dot {
    width: 6px;
    height: 6px;
    border-radius: $radius-pill;
    background-color: currentColor;
  }

  &--primary {
    background-color: $color-primary-tint;
    border-color: $color-soft-sage;
    color: $color-primary;
  }

  &--secondary {
    background-color: $color-secondary-tint;
    border-color: rgba(13, 168, 93, 0.3);
    color: $color-primary;
  }

  &--accent {
    background-color: $color-accent-tint;
    border-color: rgba(67, 196, 15, 0.35);
    color: $color-primary;
  }

  &--neutral {
    background-color: $color-surface-muted;
    border-color: $color-light-gray;
    color: $color-text-secondary;
  }

  &--error {
    background-color: $color-error-tint;
    border-color: rgba(198, 15, 14, 0.25);
    color: $color-error;
  }
}
```

### `NarxRadar-AI/frontend/admin-web/src/components/Badge/Badge.tsx`

```tsx
import type { HTMLAttributes, ReactElement } from 'react';
import type { SemanticVariant } from '@/types/common';
import './Badge.scss';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: SemanticVariant;
  size?: 'sm' | 'md';
  showDot?: boolean;
}

export function Badge({
  variant = 'neutral',
  size = 'sm',
  showDot = false,
  className = '',
  children,
  ...rest
}: BadgeProps): ReactElement {
  const classes = ['nr-badge', `nr-badge--${variant}`, `nr-badge--${size}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes} {...rest}>
      {showDot ? <span className="nr-badge__dot" aria-hidden="true" /> : null}
      <span>{children}</span>
    </span>
  );
}
```

### `NarxRadar-AI/frontend/admin-web/src/components/Container/Container.scss`

```scss
@use 'index' as *;

.nr-container {
  width: 100%;
  margin-inline: auto;
  padding-inline: $space-4;

  @include respond-above($breakpoint-md) {
    padding-inline: $space-6;
  }

  &--sm {
    max-width: $container-sm;
  }

  &--md {
    max-width: $container-md;
  }

  &--lg {
    max-width: $container-lg;
  }

  &--xl {
    max-width: $container-xl;
  }

  &--fluid {
    max-width: 100%;
  }
}
```

### `NarxRadar-AI/frontend/admin-web/src/components/Container/Container.tsx`

```tsx
import type { HTMLAttributes, ReactElement } from 'react';
import './Container.scss';

export type ContainerSize = 'sm' | 'md' | 'lg' | 'xl' | 'fluid';

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: ContainerSize;
}

export function Container({
  size = 'xl',
  className = '',
  children,
  ...rest
}: ContainerProps): ReactElement {
  const classes = ['nr-container', `nr-container--${size}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}
```

### `NarxRadar-AI/frontend/admin-web/src/components/index.ts`

```ts
export { Badge, type BadgeProps } from './Badge/Badge';
export { Button, type ButtonProps, type ButtonVariant } from './Button/Button';
export { Card, type CardPadding, type CardProps, type CardVariant } from './Card/Card';
export { Container, type ContainerProps, type ContainerSize } from './Container/Container';
export { Input, type InputProps } from './Input/Input';
```

### `NarxRadar-AI/frontend/admin-web/src/features/index.ts`

```ts
// Domain feature module boundaries for NarxRadar AI Admin Console.
// Operational modules will be mounted here in Phase 2+.
export const ADMIN_FEATURE_DOMAINS = [
  'catalog-moderation',
  'merchant-governance',
  'pricing-rules',
  'ingestion-pipelines',
] as const;

export type AdminFeatureDomain = (typeof ADMIN_FEATURE_DOMAINS)[number];
```

### `NarxRadar-AI/frontend/admin-web/src/layouts/AdminLayout.scss`

```scss
@use 'index' as *;

.nr-admin-layout {
  min-height: 100vh;
  display: flex;
  background-color: $color-surface-subtle;

  &__sidebar {
    position: fixed;
    inset-block: 0;
    left: 0;
    z-index: $z-drawer;
    width: $sidebar-width-admin;
    background-color: $color-white;
    border-right: $border-width-thin solid $color-light-gray;
    display: flex;
    flex-direction: column;
    transform: translateX(-100%);
    transition:
      width $transition-base,
      transform $transition-base;

    &--mobile-open {
      transform: translateX(0);
    }

    @include respond-above($breakpoint-lg) {
      position: sticky;
      top: 0;
      height: 100vh;
      transform: translateX(0);
      flex-shrink: 0;
    }

    &--collapsed {
      @include respond-above($breakpoint-lg) {
        width: $sidebar-width-admin-collapsed;
      }
    }
  }

  &__backdrop {
    position: fixed;
    inset: 0;
    z-index: ($z-drawer - 1);
    background-color: rgba(23, 23, 23, 0.35);

    @include respond-above($breakpoint-lg) {
      display: none;
    }
  }

  &__sidebar-head {
    height: $header-height-admin;
    padding-inline: $space-4;
    border-bottom: $border-width-thin solid $color-light-gray;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: $space-2;
  }

  &__brand {
    display: inline-flex;
    align-items: center;
    gap: $space-3;
    overflow: hidden;
  }

  &__brand-title {
    font-size: $font-size-sm;
    font-weight: $font-weight-bold;
    color: $color-primary;
    white-space: nowrap;
  }

  &__nav {
    flex: 1;
    padding: $space-4 $space-3;
    display: flex;
    flex-direction: column;
    gap: $space-1;
  }

  &__nav-item {
    display: flex;
    align-items: center;
    gap: $space-3;
    height: 40px;
    padding-inline: $space-3;
    border-radius: $radius-md;
    font-size: $font-size-sm;
    font-weight: $font-weight-medium;
    color: $color-text-secondary;
    transition:
      background-color $transition-fast,
      color $transition-fast;

    &--active {
      background-color: $color-primary-tint;
      color: $color-primary;
      font-weight: $font-weight-semibold;
    }

    &:hover:not(&--active) {
      background-color: $color-surface-muted;
      color: $color-text-main;
    }
  }

  &__sidebar-foot {
    padding: $space-3;
    border-top: $border-width-thin solid $color-light-gray;
    font-size: $font-size-xs;
    color: $color-text-muted;
  }

  &__workspace {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }

  &__topbar {
    position: sticky;
    top: 0;
    z-index: $z-sticky;
    height: $header-height-admin;
    padding-inline: $space-4;
    background-color: $color-white;
    border-bottom: $border-width-thin solid $color-light-gray;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: $space-3;

    @include respond-above($breakpoint-md) {
      padding-inline: $space-6;
    }
  }

  &__topbar-left {
    display: flex;
    align-items: center;
    gap: $space-3;
  }

  &__mobile-trigger {
    @include respond-above($breakpoint-lg) {
      display: none;
    }
  }

  &__collapse-trigger {
    display: none;

    @include respond-above($breakpoint-lg) {
      display: inline-flex;
    }
  }

  &__workspace-label {
    font-size: $font-size-sm;
    font-weight: $font-weight-semibold;
    color: $color-text-main;
  }

  &__content {
    flex: 1;
    padding-block: $space-6;
  }
}
```

### `NarxRadar-AI/frontend/admin-web/src/layouts/AdminLayout.tsx`

```tsx
import type { ReactElement } from 'react';
import { LayoutDashboard, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { BrandMark } from '@/assets/BrandMark';
import { Badge, Button, Container } from '@/components';
import { ROUTE_PATHS } from '@/routes/paths';
import { useAdminUiStore } from '@/stores/adminUiStore';
import './AdminLayout.scss';

export function AdminLayout(): ReactElement {
  const isCollapsed = useAdminUiStore((state) => state.isSidebarCollapsed);
  const isMobileOpen = useAdminUiStore((state) => state.isMobileSidebarOpen);
  const toggleSidebar = useAdminUiStore((state) => state.toggleSidebar);
  const toggleMobileSidebar = useAdminUiStore((state) => state.toggleMobileSidebar);
  const closeMobileSidebar = useAdminUiStore((state) => state.closeMobileSidebar);

  const sidebarClasses = [
    'nr-admin-layout__sidebar',
    isCollapsed ? 'nr-admin-layout__sidebar--collapsed' : '',
    isMobileOpen ? 'nr-admin-layout__sidebar--mobile-open' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="nr-admin-layout">
      {isMobileOpen ? (
        <div
          className="nr-admin-layout__backdrop"
          aria-hidden="true"
          onClick={closeMobileSidebar}
        />
      ) : null}

      <aside className={sidebarClasses} aria-label="Admin navigation">
        <div className="nr-admin-layout__sidebar-head">
          <Link
            to={ROUTE_PATHS.DASHBOARD}
            className="nr-admin-layout__brand"
            onClick={closeMobileSidebar}
          >
            <BrandMark size={30} />
            {!isCollapsed ? (
              <span className="nr-admin-layout__brand-title">NarxRadar Admin</span>
            ) : null}
          </Link>
        </div>

        <nav className="nr-admin-layout__nav">
          <NavLink
            to={ROUTE_PATHS.DASHBOARD}
            end
            onClick={closeMobileSidebar}
            className={({ isActive }) =>
              [
                'nr-admin-layout__nav-item',
                isActive ? 'nr-admin-layout__nav-item--active' : '',
              ]
                .filter(Boolean)
                .join(' ')
            }
          >
            <LayoutDashboard size={18} />
            {!isCollapsed ? <span>Foundation Overview</span> : null}
          </NavLink>
        </nav>

        <div className="nr-admin-layout__sidebar-foot">
          {!isCollapsed ? <span className="nr-mono">v0.1.0 · Phase 1</span> : <span>v0.1</span>}
        </div>
      </aside>

      <div className="nr-admin-layout__workspace">
        <header className="nr-admin-layout__topbar">
          <div className="nr-admin-layout__topbar-left">
            <Button
              variant="ghost"
              size="sm"
              className="nr-admin-layout__mobile-trigger"
              onClick={toggleMobileSidebar}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="nr-admin-layout__collapse-trigger"
              onClick={toggleSidebar}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            </Button>

            <span className="nr-admin-layout__workspace-label">
              Operations &amp; Price Governance Console
            </span>
          </div>

          <Badge variant="primary" showDot>
            Phase 1 Foundation
          </Badge>
        </header>

        <main className="nr-admin-layout__content">
          <Container size="fluid">
            <Outlet />
          </Container>
        </main>
      </div>
    </div>
  );
}
```

### `NarxRadar-AI/frontend/admin-web/src/pages/DashboardPage.scss`

```scss
@use 'index' as *;

.nr-admin-dashboard {
  display: flex;
  flex-direction: column;
  gap: $space-6;

  &__header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: $space-4;
  }

  &__title {
    font-size: $font-size-2xl;
    font-weight: $font-weight-bold;
    letter-spacing: -0.02em;
    line-height: $line-height-tight;
    margin-bottom: $space-2;
  }

  &__subtitle {
    max-width: 66ch;
    font-size: $font-size-sm;
    color: $color-text-secondary;
  }

  &__grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: $space-4;

    @include respond-above($breakpoint-md) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  &__stat-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: $space-3;
  }

  &__stat-label {
    font-size: $font-size-xs;
    font-weight: $font-weight-semibold;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: $color-text-muted;
  }

  &__stat-value {
    font-size: $font-size-lg;
    font-weight: $font-weight-bold;
    color: $color-text-main;
    margin-bottom: $space-1;
  }

  &__stat-note {
    font-size: $font-size-xs;
    color: $color-text-secondary;
  }

  &__controls {
    display: grid;
    grid-template-columns: 1fr;
    gap: $space-4;
    align-items: end;

    @include respond-above($breakpoint-md) {
      grid-template-columns: minmax(0, 1fr) auto;
    }
  }

  &__buttons {
    display: flex;
    flex-wrap: wrap;
    gap: $space-2;
  }
}
```

### `NarxRadar-AI/frontend/admin-web/src/pages/DashboardPage.tsx`

```tsx
import { useState, type ReactElement } from 'react';
import { Activity, Database, Lock, Search } from 'lucide-react';
import { Badge, Button, Card, Input } from '@/components';
import { useDocumentTitle } from '@/hooks';
import './DashboardPage.scss';

export function DashboardPage(): ReactElement {
  useDocumentTitle('Overview — NarxRadar AI Admin');
  const [filterText, setFilterText] = useState('');

  return (
    <div className="nr-admin-dashboard">
      <div className="nr-admin-dashboard__header">
        <div>
          <h1 className="nr-admin-dashboard__title">Admin Console Foundation</h1>
          <p className="nr-admin-dashboard__subtitle">
            Operational shell for NarxRadar AI catalog moderation, merchant governance, and
            pricing intelligence workflows. Configured with shared SCSS design tokens and
            strict TypeScript boundaries.
          </p>
        </div>

        <Badge variant="secondary" size="md" showDot>
          Design System Ready
        </Badge>
      </div>

      <section className="nr-admin-dashboard__grid" aria-label="System foundation modules">
        <Card>
          <div className="nr-admin-dashboard__stat-top">
            <span className="nr-admin-dashboard__stat-label">Shared Token Layer</span>
            <Activity size={16} color="#024323" />
          </div>
          <p className="nr-admin-dashboard__stat-value nr-mono">100% Synced</p>
          <p className="nr-admin-dashboard__stat-note">
            Consumes canonical tokens from frontend/shared/styles without variable duplication.
          </p>
        </Card>

        <Card>
          <div className="nr-admin-dashboard__stat-top">
            <span className="nr-admin-dashboard__stat-label">API Transport</span>
            <Database size={16} color="#0DA85D" />
          </div>
          <p className="nr-admin-dashboard__stat-value nr-mono">Axios + RQ v5</p>
          <p className="nr-admin-dashboard__stat-note">
            Normalized ApiError handling and query cache defaults ready for backend endpoints.
          </p>
        </Card>

        <Card>
          <div className="nr-admin-dashboard__stat-top">
            <span className="nr-admin-dashboard__stat-label">Code Governance</span>
            <Lock size={16} color="#024323" />
          </div>
          <p className="nr-admin-dashboard__stat-value nr-mono">Strict TS + ESLint</p>
          <p className="nr-admin-dashboard__stat-note">
            Zero-any enforcement, consistent type imports, and isolated feature domains.
          </p>
        </Card>
      </section>

      <Card variant="default" padding="md">
        <div className="nr-admin-dashboard__controls">
          <Input
            label="Admin Component & Focus Verification"
            placeholder="Test input focus ring, error state, and button hierarchy..."
            value={filterText}
            onChange={(event) => {
              setFilterText(event.target.value);
            }}
            leftIcon={<Search size={16} />}
            hint="Foundation verification control (no backend requests)."
          />

          <div className="nr-admin-dashboard__buttons">
            <Button variant="primary">Primary</Button>
            <Button variant="outline">Outline</Button>
            <Button
              variant="danger"
              onClick={() => {
                setFilterText('');
              }}
            >
              Clear
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
```

### `NarxRadar-AI/frontend/admin-web/src/pages/NotFoundPage.scss`

```scss
@use 'index' as *;

.nr-admin-not-found {
  max-width: 520px;
  margin: $space-12 auto;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: $space-4;

  &__code {
    font-family: $font-family-mono;
    font-size: $font-size-2xl;
    font-weight: $font-weight-bold;
    color: $color-primary;
  }

  &__title {
    font-size: $font-size-xl;
    font-weight: $font-weight-semibold;
  }

  &__desc {
    font-size: $font-size-sm;
    color: $color-text-secondary;
  }
}
```

### `NarxRadar-AI/frontend/admin-web/src/pages/NotFoundPage.tsx`

```tsx
import type { ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card } from '@/components';
import { useDocumentTitle } from '@/hooks';
import { ROUTE_PATHS } from '@/routes/paths';
import './NotFoundPage.scss';

export function NotFoundPage(): ReactElement {
  useDocumentTitle('404 — NarxRadar AI Admin');
  const navigate = useNavigate();

  return (
    <Card padding="lg" className="nr-admin-not-found">
      <span className="nr-admin-not-found__code">404</span>
      <h1 className="nr-admin-not-found__title">Route Not Found</h1>
      <p className="nr-admin-not-found__desc">
        The requested administrative route does not exist in the current router tree.
      </p>
      <Button
        variant="primary"
        onClick={() => {
          void navigate(ROUTE_PATHS.DASHBOARD);
        }}
      >
        Back to Admin Overview
      </Button>
    </Card>
  );
}
```

### `NarxRadar-AI/frontend/admin-web/src/routes/paths.ts`

```ts
export const ROUTE_PATHS = {
  DASHBOARD: '/',
  NOT_FOUND: '*',
} as const;
```

### `NarxRadar-AI/frontend/admin-web/src/routes/AppRouter.tsx`

```tsx
import type { ReactElement } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AdminLayout } from '@/layouts/AdminLayout';
import { DashboardPage } from '@/pages/DashboardPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ROUTE_PATHS } from '@/routes/paths';

export function AppRouter(): ReactElement {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route path={ROUTE_PATHS.DASHBOARD} element={<DashboardPage />} />
        <Route path={ROUTE_PATHS.NOT_FOUND} element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
```

### `NarxRadar-AI/frontend/admin-web/src/app/AppProviders.tsx`

```tsx
import type { ReactElement, ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { queryClient } from '@/services/queryClient';

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps): ReactElement {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{children}</BrowserRouter>
    </QueryClientProvider>
  );
}
```

### `NarxRadar-AI/frontend/admin-web/src/app/App.tsx`

```tsx
import type { ReactElement } from 'react';
import { AppProviders } from '@/app/AppProviders';
import { AppRouter } from '@/routes/AppRouter';

export function App(): ReactElement {
  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  );
}
```

### `NarxRadar-AI/frontend/admin-web/src/main.tsx`

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app/App';
import '@/styles/main.scss';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root container #root was not found in index.html');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

---

## 6. Final Report

### 1. Files and Folders Created

- **Repository Root**:
  - `.gitignore` (excludes `node_modules`, `dist`, `.vite`, `.env*`, keys/secrets, logs, and IDE artifacts)
  - `README.md` (setup, port mapping, and validation commands)
- **Shared SCSS Design System (`frontend/shared/styles/`)**:
  - `_tokens.scss`, `_mixins.scss`, `_root.scss`, `_reset.scss`
- **Public Web (`frontend/public-web/`)**:
  - Tooling & env: `package.json`, `.env.example`, `index.html`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `eslint.config.js`
  - Source architecture (`src/`): `main.tsx`, `app/` (`App.tsx`, `AppProviders.tsx`), `assets/BrandMark.tsx`, `components/` (`Button`, `Input`, `Card`, `Badge`, `Container`, `index.ts`), `features/index.ts`, `hooks/` (`useDebounce`, `useDocumentTitle`, `useMediaQuery`, `index.ts`), `layouts/` (`PublicLayout.tsx`, `PublicLayout.scss`), `pages/` (`HomePage.tsx`, `HomePage.scss`, `NotFoundPage.tsx`, `NotFoundPage.scss`), `routes/` (`paths.ts`, `AppRouter.tsx`), `services/` (`httpClient.ts`, `queryClient.ts`), `stores/uiStore.ts`, `styles/` (`_index.scss`, `main.scss`), `types/` (`api.ts`, `common.ts`, `env.d.ts`)
- **Admin Web (`frontend/admin-web/`)**:
  - Tooling & env: `package.json`, `.env.example`, `index.html`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `eslint.config.js`
  - Source architecture (`src/`): `main.tsx`, `app/` (`App.tsx`, `AppProviders.tsx`), `assets/BrandMark.tsx`, `components/` (`Button`, `Input`, `Card`, `Badge`, `Container`, `index.ts`), `features/index.ts`, `hooks/` (`useDebounce`, `useDocumentTitle`, `useMediaQuery`, `index.ts`), `layouts/` (`AdminLayout.tsx`, `AdminLayout.scss`), `pages/` (`DashboardPage.tsx`, `DashboardPage.scss`, `NotFoundPage.tsx`, `NotFoundPage.scss`), `routes/` (`paths.ts`, `AppRouter.tsx`), `services/` (`httpClient.ts`, `queryClient.ts`), `stores/adminUiStore.ts`, `styles/` (`_index.scss`, `main.scss`), `types/` (`api.ts`, `common.ts`, `env.d.ts`)

### 2. Dependencies Installed and Versions

Both `frontend/public-web/package.json` and `frontend/admin-web/package.json` specify identical, compatible versions:

| Package | Version | Purpose |
| :--- | :--- | :--- |
| `react` / `react-dom` | `^19.1.0` | UI runtime |
| `react-router-dom` | `^7.6.0` | Client-side routing |
| `@tanstack/react-query` | `^5.76.0` | Server-state caching & synchronization |
| `zustand` | `^5.0.5` | Lightweight client UI state |
| `axios` | `^1.21.1` | HTTP transport with typed error normalization |
| `lucide-react` | `^0.511.0` | Consistent icon primitives |
| `vite` | `^6.3.5` | Dev server & production bundler (modern Dart Sass API) |
| `@vitejs/plugin-react` | `^4.5.0` | React Fast Refresh & JSX transform |
| `typescript` | `~5.8.3` | Strict static type checking |
| `sass` | `^1.89.0` | Modern `@use`/`@forward` SCSS compilation |
| `eslint` / `typescript-eslint` | `^9.27.0` / `^8.32.1` | Flat-config strict TypeScript & React Hooks linting |

### 3. Architecture Decisions

- **Single-Source Shared SCSS Tokens (`frontend/shared/styles/`)**: Instead of duplicating variables across both apps or introducing a heavy monorepo build pipeline, `vite.config.ts` in both applications configures Dart Sass `loadPaths` pointing to `../shared/styles`. Both apps remain 100% independently runnable while sharing identical design tokens (`#024323`, `#0DA85D`, `#43C40F`, `#B3C5BB`, `#FEFEFE`, `#E0DEDE`, `#C60F0E`, `#171717`).
- **Distinct Purpose-Built Layouts**: `public-web` implements a consumer top-header + container + footer shell (`PublicLayout`) with locale switching (`UZ` / `RU` / `EN`), whereas `admin-web` implements a collapsible operational sidebar + sticky topbar workspace (`AdminLayout`).
- **Accessibility & Fintech Restraint**: Primary CTAs pair `#024323` with `#FEFEFE` (`11.98:1` WCAG AAA contrast), all interactive elements implement `:focus-visible` outlines (`2px solid #0DA85D`), and numeric metrics use `tabular-nums`.
- **Clean Backend Boundary**: `services/httpClient.ts` reads `VITE_API_BASE_URL` and normalizes network/HTTP errors into `ApiError` without coupling to mock APIs or fake data.

### 4. Commands to Run and Verify Each Application

**Public Web (`http://localhost:5173`)**:

```bash
cd frontend/public-web
cp .env.example .env
npm install
npm run typecheck
npm run lint
npm run build
npm run dev
```

**Admin Web (`http://localhost:5174`)**:

```bash
cd frontend/admin-web
cp .env.example .env
npm install
npm run typecheck
npm run lint
npm run build
npm run dev
```

### 5. TypeScript, ESLint, and Build Results

- **Not yet executed in this environment**: Because direct shell/filesystem access is unavailable in this chat environment, `npm install`, `npm run typecheck`, `npm run lint`, and `npm run build` have not been executed here. All code has been authored to conform strictly to `tsconfig.app.json` (`strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `noUncheckedIndexedAccess: true`) and `eslint.config.js` (`strictTypeChecked` + `consistent-type-imports`).

### 6. Unresolved Issues

- **Local Execution Verification Pending**: Once the files above are saved into `NarxRadar-AI/`, run the commands in Section 4 inside both `frontend/public-web` and `frontend/admin-web` to generate `package-lock.json` and confirm clean `typecheck`, `lint`, and `build` exit codes.
- **UI Component Sharing (Future Phase Consideration)**: In Phase 1, UI primitives (`Button`, `Input`, `Card`, `Badge`, `Container`) are cleanly encapsulated in each app's `src/components/` while sharing `frontend/shared/styles/`. If component count grows significantly in Phase 2+, they can be promoted into `frontend/shared/components/` using the exact same Vite alias pattern.