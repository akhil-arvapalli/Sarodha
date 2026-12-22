import type { User } from "@supabase/supabase-js";

export const SYNTHETIC_SUFFIX = "@phone.sarodha.in";

export function syntheticEmail(digits: string): string {
  return `${digits}${SYNTHETIC_SUFFIX}`;
}

export function formatPhone(phone: string | null | undefined): string {
  const digits = (phone ?? "").replace(/\D/g, "").slice(-10);
  if (digits.length !== 10) return phone ?? "";
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
}

/**
 * The phone number this account signs in with: a phone Supabase has
 * confirmed, or the number inside the synthetic login email.
 *
 * It deliberately ignores `user_metadata.phone`. Metadata is written by the
 * browser at sign-up and any signed-in user can rewrite their own with the
 * public key, so it must never decide what data an account may see.
 */
export function getLoginPhone(user: User | null | undefined): string {
  if (!user) return "";
  if (user.phone && user.phone_confirmed_at) {
    return user.phone.replace(/\D/g, "").slice(-10);
  }
  const match = (user.email ?? "").match(/^(\d{10})@phone\.sarodha\.in$/);
  return match ? match[1] : "";
}

/**
 * A phone number to SHOW or to pre-fill a form with. Falls back to the
 * number typed at sign-up. For display only: use `getLoginPhone` (or better,
 * the user id) for anything that decides access.
 */
export function getAccountPhone(user: User | null | undefined): string {
  if (!user) return "";
  const login = getLoginPhone(user);
  if (login) return login;
  const meta = user.user_metadata as { phone?: string } | undefined;
  return meta?.phone ? meta.phone.replace(/\D/g, "").slice(-10) : "";
}
