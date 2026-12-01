import { NextResponse } from "next/server";
import { auth, signOut } from "@/auth";

export async function GET() {
  const session = await auth();
  const idToken = session?.idToken;

  await signOut({ redirect: false });

  const issuer = process.env.AUTH_KEYCLOAK_ISSUER;
  const appUrl = process.env.AUTH_URL || "http://localhost:3000";

  if (issuer) {
    const logoutUrl = new URL(`${issuer}/protocol/openid-connect/logout`);
    logoutUrl.searchParams.set("post_logout_redirect_uri", `${appUrl}/`);
    if (idToken) {
      logoutUrl.searchParams.set("id_token_hint", idToken);
    }
    return NextResponse.redirect(logoutUrl.toString());
  }

  return NextResponse.redirect(`${appUrl}/`);
}
