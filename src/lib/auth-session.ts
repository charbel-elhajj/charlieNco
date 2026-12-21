import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

/** Rôles autorisés dans l'espace interne (plugin admin de Better Auth). */
export const STAFF_ROLES = ["admin", "owner"] as const;

export type StaffRole = (typeof STAFF_ROLES)[number];

export type StaffSession = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;

/** Session courante côté serveur (RSC / Server Actions), ou `null`. */
export async function getServerSession(): Promise<StaffSession | null> {
  const headerList = await headers();
  return auth.api.getSession({ headers: headerList });
}

function isStaffRole(role: string | null | undefined): role is StaffRole {
  return (STAFF_ROLES as readonly string[]).includes(role ?? "");
}

/**
 * Protection sérieuse du périmètre /admin : vérifie une session active ET un
 * rôle autorisé (`admin` ou `owner`), sinon redirection vers /admin/login.
 * La vérification du cookie dans `proxy.ts` n'est qu'une optimisation
 * optimiste ; c'est ici que l'autorisation est réellement contrôlée.
 */
export async function requireAdminOrOwner(): Promise<StaffSession> {
  const session = await getServerSession();
  if (!session || !isStaffRole(session.user.role)) {
    redirect("/admin/login");
  }
  return session;
}

/**
 * Variante sans redirection pour les Server Actions : renvoie `null` si le
 * visiteur n'est pas un membre du personnel authentifié ; l'appelant renvoie
 * alors un message d'erreur à l'utilisateur plutôt que de rediriger.
 */
export async function getStaffSession(): Promise<StaffSession | null> {
  const session = await getServerSession();
  if (!session || !isStaffRole(session.user.role)) {
    return null;
  }
  return session;
}
