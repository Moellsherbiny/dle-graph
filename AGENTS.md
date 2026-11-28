# Repository Guidelines

## Project Structure & Module Organization

This is a Next.js 16 App Router application written in TypeScript. Route files and layouts live in `app/`, grouped by feature and route segment (for example, `app/dashboard/` and `app/(auth)/`). Reusable UI belongs in `components/`, with feature-specific components in subdirectories such as `components/quizzes/`. Put server actions in `actions/<feature>/`, shared server/client helpers in `lib/`, validation schemas in `schemas/`, and shared types in `types/`.

Prisma schema and migrations are in `prisma/`; generated Prisma client code is in `generated/prisma/` and should not be edited by hand. Static assets belong in `public/`, while global CSS is in `styles/globals.css`.

## Build, Test, and Development Commands

Use pnpm, as indicated by `pnpm-lock.yaml`:

- `pnpm dev` â€” start the local development server.
- `pnpm build` â€” create a production build and catch Next.js/type build failures.
- `pnpm start` â€” serve a completed production build.
- `pnpm lint` â€” run ESLint with automatic fixes (`eslint --fix`). Review the resulting diff before committing.
- `pnpm prisma generate` â€” regenerate the Prisma client after changing `prisma/schema.prisma`.

There is currently no automated test script or committed test suite. Add focused tests alongside a new testing setup when changing behavior that warrants regression coverage.

## Coding Style & Naming Conventions

Use TypeScript with strict compiler settings and the `@/` import alias. Follow the existing four-space indentation and double-quote style. Use `kebab-case` for directories and most filenames (for example, `get-dashboard-data.ts`), `PascalCase` for React component names, and `camelCase` for functions, variables, and server actions. Keep components small and feature-focused; use `"use client"` only when browser APIs, hooks, or interactive state require it.

ESLint enforces React, accessibility, import-order, unused-import, and Prettier rules. Resolve warnings introduced by your changes; prefix intentionally unused arguments with `_`.

## Commit & Pull Request Guidelines

Recent commits use concise, imperative, title-cased subjects, such as `Refactor code structure for improved readability and maintainability`. Keep each commit focused and explain the affected area. Pull requests should describe the user-visible change, link relevant issues, note schema or environment-variable changes, and include screenshots for UI changes. Run `pnpm lint` and `pnpm build` before requesting review.

## Security & Configuration

Keep credentials in `.env` only; never commit secrets or database connection strings. Treat migrations and the database dump files as sensitive: review schema changes carefully and do not modify generated client files manually.
