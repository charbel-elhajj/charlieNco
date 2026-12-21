// Seed idempotent des deux comptes internes (admin développeur + owner Joséphine).
// Exécuter depuis la racine : `npx tsx prisma/seed.ts`
//
// SÉCURITÉ : aucun identifiant réel n'est codé en dur ici. Les valeurs sont
// lues depuis .env.local via les variables SEED_* (voir .env.example). Le
// script ne réinvente jamais de mot de passe : s'il manque une variable, il
// s'arrête avec un message clair.

import { randomUUID } from "node:crypto";
import { join } from "node:path";

import { config } from "dotenv";

// L'environnement doit être chargé AVANT tout import de @/lib/prisma (qui lit
// DATABASE_URL à l'exécution) : d'où les imports dynamiques dans main().
// NODE_ENV=production → seeds sur la branche Neon `production` (.env.production) ;
// sinon la branche de travail courante (.env.local).
config({
  path: join(
    process.cwd(),
    process.env["NODE_ENV"] === "production" ? ".env.production" : ".env.local",
  ),
});

const REQUIRED_VARS = [
  "SEED_ADMIN_EMAIL",
  "SEED_ADMIN_PASSWORD",
  "SEED_OWNER_EMAIL",
  "SEED_OWNER_PASSWORD",
] as const;

type StaffRole = "admin" | "owner";
type StaffPrisma = Awaited<typeof import("@/lib/prisma")>["prisma"];

async function main() {  const missing = REQUIRED_VARS.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    console.error(
      `[seed] Variables manquantes dans .env.local : ${missing.join(", ")}.\n` +
        "Renseignez-les (voir .env.example) puis relancez `npx tsx prisma/seed.ts`.",
    );
    process.exit(1);
  }

  const { prisma } = await import("@/lib/prisma");
  const { auth } = await import("@/lib/auth");

  // Résout le contexte Better Auth : ctx.password.hash est EXACTEMENT le hash
  // utilisé par Better Auth pour vérifier les mots de passe credential.
  const ctx = await auth.$context;

  await seedAccount(prisma, ctx, {
    email: process.env.SEED_ADMIN_EMAIL!,
    rawPassword: process.env.SEED_ADMIN_PASSWORD!,
    role: "admin",
    name: "Administrateur",
  });

  await seedAccount(prisma, ctx, {
    email: process.env.SEED_OWNER_EMAIL!,
    rawPassword: process.env.SEED_OWNER_PASSWORD!,
    role: "owner",
    name: "Joséphine",
  });

  await prisma.$disconnect();
  console.log("[seed] Terminé.");
}

/** Crée le compte user + son compte credential ; ignore silencieusement si l'e-mail existe déjà. */
async function seedAccount(
  prisma: StaffPrisma,
  ctx: Awaited<typeof import("@/lib/auth")["auth"]["$context"]>,
  input: {
    readonly email: string;
    readonly rawPassword: string;
    readonly role: StaffRole;
    readonly name: string;
  },
) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    console.log(`[seed] Compte « ${input.role} » déjà présent (${existing.email}) — ignoré.`);
    return;
  }

  // Le hash vient de Better Auth lui-même (même algorithme, même sel
  // signé) : on passe par le hash du contexte de l'instance `auth`.
  const hashedPassword = await ctx.password.hash(input.rawPassword);

  const id = randomUUID();
  await prisma.$transaction(async (tx) => {
    await tx.user.create({
      data: { id, name: input.name, email: input.email, emailVerified: true, role: input.role },
    });
    await tx.account.create({
      data: {
        id: randomUUID(),
        accountId: id,
        providerId: "credential",
        userId: id,
        password: hashedPassword,
      },
    });
  });

  console.log(`[seed] Compte « ${input.role} » créé (${input.email}).`);
}

main().catch((error) => {
  console.error("[seed] Échec :", error);
  process.exit(1);
});
