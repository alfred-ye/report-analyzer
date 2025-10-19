# RA Frontend

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VSCode](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur) + [TypeScript Vue Plugin (Volar)](https://marketplace.visualstudio.com/items?itemName=Vue.vscode-typescript-vue-plugin).

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [TypeScript Vue Plugin (Volar)](https://marketplace.visualstudio.com/items?itemName=Vue.vscode-typescript-vue-plugin) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

## Environment Configuration

This project supports different API base URLs for development and production environments:

### Environment Files

- `.env.development` - Development environment variables
- `.env.production` - Production environment variables

### Environment Variable Configuration Methods

The project supports two environment variable configuration methods:

#### Method 1: Separate Configuration (Recommended)

Separately set `VITE_API_BASE_URL` and `VITE_API_PROXY_TARGET`:

- `VITE_API_BASE_URL`: API base URL used by frontend code
- `VITE_API_PROXY_TARGET`: Vite proxy target address

#### Method 2: Single Environment Variable

Set only `VITE_API_BASE_URL`, and the system will automatically extract the host and port for proxy configuration.

### API Base URL Configuration Priority

API base URL (`VITE_API_BASE_URL`) is the API address used by frontend code:

1. Environment variable `VITE_API_BASE_URL`
2. Development environment defaults to `/api` (forwarded through Vite proxy)
3. Production environment defaults to `https://your-production-api.com/api`

### Setting up Environment Variables

Create or modify the environment files in the project root:

**.env.development**

```env
# Method 1: Separate configuration (recommended)
VITE_API_BASE_URL=/api
VITE_API_PROXY_TARGET=http://localhost:3000

# Method 2: Single environment variable
# VITE_API_BASE_URL=http://localhost:3000
```

**.env.production**

```env
VITE_API_BASE_URL=https://your-production-api.com/api
```

> Note: `VITE_API_PROXY_TARGET` is not needed in production environment as Vite proxy only works in development mode.

### Proxy Configuration

In development, the Vite proxy is configured in `vite.config.ts` to forward `/api` requests to `http://localhost:3000`.

### Vite Proxy Configuration

Vite proxy target address (`VITE_API_PROXY_TARGET`) is only used in development environment to avoid CORS issues:

- Environment variable `VITE_API_PROXY_TARGET` (takes precedence)
- If not set, uses the value of `VITE_API_BASE_URL`
- Development environment defaults to `http://localhost:3000`
- This configuration tells the Vite development server where to proxy `/api` requests
