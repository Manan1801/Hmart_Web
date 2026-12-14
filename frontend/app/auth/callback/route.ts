import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/src/lib/supabase/server";
import { getSafeRedirectPath } from "@/src/lib/auth/redirects";
import {
  PASSWORD_RECOVERY_COOKIE,
  PASSWORD_RECOVERY_COOKIE_MAX_AGE,
} from "@/src/lib/auth/recovery";

const OTP_TYPES: EmailOtpType[] = ["signup", "invite", "magiclink", "recovery", "email_change", "email"];

/**
 * Handles every link in HMART's auth emails (verify email, reset password).
 *
 * - `?code=` : default Supabase emails (PKCE). Only works in the browser
 *   that requested the email.
 * - `?token_hash=&type=` : works on any device. Used when the Supabase email
 *   templates link to /auth/callback?token_hash={{ .TokenHash }}&type=...
 * - `?error=` : Supabase sends users back with an error when a link has
 *   expired or was already used.
 */
export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const params = requestUrl.searchParams;
  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const typeParam = params.get("type");
  const type = OTP_TYPES.includes(typeParam as EmailOtpType) ? (typeParam as EmailOtpType) : null;
  const isRecovery = type === "recovery" || params.get("next") === "/reset-password";
  const next = isRecovery
    ? "/reset-password"
    : getSafeRedirectPath(params.get("next"), "/?welcome=1");

  const fail = (reason: string) =>
    NextResponse.redirect(
      new URL(
        isRecovery ? `/forgot-password?error=${reason}` : `/login?authError=${reason}`,
        requestUrl.origin,
      ),
    );

  const linkError = params.get("error_code") ?? params.get("error");
  if (linkError) {
    return fail(/expired/i.test(`${linkError} ${params.get("error_description")}`) ? "expired" : "invalid");
  }

  const supabase = await createClient();
  let ok = false;

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    ok = !error;
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
    if (!ok && !isRecovery) {
      // Supabase has already confirmed the address before redirecting here;
      // the exchange fails when the link is opened in a different browser.
      return fail("other-device");
    }
  }

  if (!ok) {
    return fail("invalid");
  }

  const response = NextResponse.redirect(new URL(next, requestUrl.origin));

  if (isRecovery) {
    response.cookies.set(PASSWORD_RECOVERY_COOKIE, "1", {
      httpOnly: true,
      maxAge: PASSWORD_RECOVERY_COOKIE_MAX_AGE,
      path: "/",
      sameSite: "lax",
      secure: requestUrl.protocol === "https:",
    });
  }

  return response;
}
