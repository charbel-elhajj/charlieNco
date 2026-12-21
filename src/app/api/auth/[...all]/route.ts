import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/lib/auth";

// Toutes les routes Better Auth (`/api/auth/sign-in/email`, `/two-factor/…`,
// etc.) sont absorbées par ce catch-all.
export const { GET, POST } = toNextJsHandler(auth);
