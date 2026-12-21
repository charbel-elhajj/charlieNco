// Configuration Prisma 7 (remplace package.json#prisma). Le fichier .env actif
// est choisi selon NODE_ENV du shell : production → .env.production (branche
// Neon `production`), sinon .env.local (branche de travail courante, `dev`).
// Le sous-processus de `migrations.seed` hérite de NODE_ENV, donc du .env choisi.
import { config } from "dotenv";

config({
  path:
    process.env["NODE_ENV"] === "production" ? ".env.production" : ".env.local",
});

import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "npx tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env["DATABASE_URL_UNPOOLED"] ?? process.env["DATABASE_URL"],
  },
});
