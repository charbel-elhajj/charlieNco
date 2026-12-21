// Seed idempotent des comptes internes (admin développeur + owner Joséphine),
// déclenché via Prisma : `npx prisma db seed` (hook migrations.seed de
// prisma7.config.ts). Le compte owner est sauté si SEED_OWNER_* est vide.
//
// SÉCURITÉ : aucun identifiant réel n'est codé en dur ici. Les valeurs sont
// lues depuis le .env actif (.env.local / .env.production) via les variables
// SEED_* (voir .env.example). Le script ne réinvente jamais de mot de passe :
// si une paire est incomplète, il s'arrête avec un message clair.

import { randomUUID } from "node:crypto";
import { join } from "node:path";

import { config } from "dotenv";

// L'environnement doit être chargé AVANT tout import de @/lib/prisma (qui lit
// DATABASE_URL à l'exécution) : d'où les imports dynamiques dans main().
config({
  path: join(
    process.cwd(),
    process.env["NODE_ENV"] === "production" ? ".env.production" : ".env.local",
  ),
});

type StaffRole = "admin" | "owner";
type AccountInput = { readonly role: StaffRole; readonly name: string };
type StaffPrisma = Awaited<typeof import("@/lib/prisma")>["prisma"];

// Une paire (e-mail + mot de passe) doit être complète pour créer le compte
// correspondant ; une paire entièrement vide saute silencieusement le compte.
const PAIRS: ReadonlyArray<
  { readonly email: string; readonly password: string } & AccountInput
> = [
  {
    email: "SEED_ADMIN_EMAIL",
    password: "SEED_ADMIN_PASSWORD",
    role: "admin",
    name: "Administrateur",
  },
  {
    email: "SEED_OWNER_EMAIL",
    password: "SEED_OWNER_PASSWORD",
    role: "owner",
    name: "Joséphine",
  },
] as const;

async function main() {
  const invalid = PAIRS.flatMap(({ email, password }) => {
    const hasEmail = Boolean(process.env[email]);
    const hasPassword = Boolean(process.env[password]);
    // Paire incomplète = configuration cassée ; paire vide = compte sauté.
    if (hasEmail === hasPassword) return [];
    return [hasEmail ? password : email];
  });
  const anyConfigured = PAIRS.some(({ email }) => Boolean(process.env[email]));
  if (invalid.length > 0 || !anyConfigured) {
    console.error(
      invalid.length > 0
        ? `[seed] Paire incomplète dans le .env actif : ${invalid.join(", ")}. ` +
            "Renseignez l'e-mail ET le mot de passe (voir .env.example) " +
            "puis relancez `npx prisma db seed`."
        : "[seed] Aucun compte à créer : renseignez au moins " +
            "SEED_ADMIN_EMAIL et SEED_ADMIN_PASSWORD.",
    );
    process.exit(1);
  }

  const { prisma } = await import("@/lib/prisma");
  const { auth } = await import("@/lib/auth");

  // Résout le contexte Better Auth : ctx.password.hash est EXACTEMENT le hash
  // utilisé par Better Auth pour vérifier les mots de passe credential.
  const ctx = await auth.$context;

  for (const pair of PAIRS) {
    if (!process.env[pair.email]) continue;
    // Better Auth normalise l'e-mail en minuscules à la connexion : on stocke
    // déjà la valeur normalisée, sinon le mot de passe ne serait jamais reconnu.
    const email = process.env[pair.email]!.trim().toLowerCase();
    await seedAccount(prisma, ctx, {
      email,
      rawPassword: process.env[pair.password]!,
      role: pair.role,
      name: pair.name,
    });
  }

  await prisma.$disconnect();
  console.log("[seed] Terminé.");
}

/** Crée le compte user + son compte credential ; ignore silencieusement si l'e-mail existe déjà. */
async function seedAccount(
  prisma: StaffPrisma,
  ctx: Awaited<
    typeof import("@/lib/auth")["auth"]["$context"]
  >,
  input: {
    readonly email: string;
    readonly rawPassword: string;
    readonly role: StaffRole;
    readonly name: string;
  },
) {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
  });
  if (existing) {
    console.log(
      `[seed] Compte « ${input.role} » déjà présent (${existing.email}) — ignoré.`,
    );
    return;
  }

  // Le hash vient de Better Auth lui-même (même algorithme, même sel signé) :
  // on passe par le hash du contexte de l'instance `auth`.
  const hashedPassword = await ctx.password.hash(input.rawPassword);

  const id = randomUUID();
  await prisma.$transaction(async (tx) => {
    await tx.user.create({
      data: {
        id,
        name: input.name,
        email: input.email,
        emailVerified: true,
        role: input.role,
      },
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
