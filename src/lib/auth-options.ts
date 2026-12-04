import { admin } from "better-auth/plugins";
import type { BetterAuthOptions } from "better-auth";

/**
 * Auth options shared by the app (src/lib/auth.ts) and scripts that build
 * their own Better Auth instance (scripts/create-admin.ts), so both hash
 * passwords and store users the same way. Must stay free of server-only
 * imports.
 *
 * Only invited admins sign in: public sign-up is off, and accounts are
 * created by `npm run admin:create`. There are no customer accounts yet.
 */
export const authOptions = {
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 12,
  },
  plugins: [admin()],
} satisfies BetterAuthOptions;

export const MIN_PASSWORD_LENGTH = authOptions.emailAndPassword.minPasswordLength;
