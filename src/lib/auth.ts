import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { admin, twoFactor } from "better-auth/plugins";

import { prisma } from "@/lib/prisma";

export const auth = betterAuth({
  appName: "L'Écho des Coussinets",
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    // Pas d'inscription publique : les comptes sont créés par Joséphine.
    disableSignUp: true,
  },
  plugins: [
    twoFactor({
      issuer: "L'Écho des Coussinets",
    }),
    admin({
      defaultRole: "owner",
      adminRoles: ["admin"],
    }),
    // Toujours en dernier : permet aux Server Actions / RSC de réécrire les
    // cookies de session via les cookies() de Next.js.
    nextCookies(),
  ],
});
