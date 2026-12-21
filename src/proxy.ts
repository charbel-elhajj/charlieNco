import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Contrôle OPTIMISTE uniquement : vérifie la présence du cookie de session
 * Better Auth (`better-auth.session_token`, géré par getSessionCookie) sur
 * /admin/* (hors /admin/login) pour rediriger tôt. La vraie autorisation
 * (session valide + rôle admin/owner) est contrôlée côté serveur par
 * `requireAdminOrOwner()` (voir src/lib/auth-session.ts).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // /admin/login reste public : évite toute boucle de redirection.
  if (pathname === "/admin/login" || pathname.startsWith("/admin/login/")) {
    return NextResponse.next();
  }

  // Renvoie le token de session (préfixe `better-auth.`, variante `__Secure-`
  // incluse) ou null — jamais un faux négatif sur une session valide.
  if (!getSessionCookie(request.headers)) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
