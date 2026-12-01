import NextAuth from "next-auth";
import Keycloak from "next-auth/providers/keycloak";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      roles: string[];
    };
    idToken?: string;
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Keycloak],
  callbacks: {
    async jwt({ token, account, profile }) {
      if (account && profile) {
        token.sub = profile.sub ?? token.sub;
        token.idToken = account.id_token;
        const realmAccess = (profile as { realm_access?: { roles?: string[] } }).realm_access;
        token.roles = realmAccess?.roles ?? [];
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.sub as string) || "";
        session.user.roles = (token.roles as string[]) || [];
      }
      session.idToken = token.idToken as string | undefined;
      return session;
    },
  },
});
