import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {env} from 'cloudflare:workers';
import {verifyAccess} from '@/lib/access-jwt';
import {readStaffUser,staffToken} from '@/lib/staff-auth';
import {cookieToken} from '@/lib/opaque-token';

export function usesCloudflareAccess(){return env.AUTH_MODE==='cloudflare-access';}
export function usesStaffCodes(){return env.AUTH_MODE==='staff-codes';}
export function usesStandaloneAuth(){return usesCloudflareAccess()||usesStaffCodes()||process.env.PETSINA_DEPLOY_TARGET==='cloudflare';}

export type ChatGPTUser = {
  userId: string;
  displayName: string;
  email: string;
  fullName: string | null;
  scopeTenant?: string;
};

const USER_ID_HEADER = "oai-authenticated-user-id";
const USER_EMAIL_HEADER = "oai-authenticated-user-email";
const USER_FULL_NAME_HEADER = "oai-authenticated-user-full-name";
const USER_FULL_NAME_ENCODING_HEADER =
  "oai-authenticated-user-full-name-encoding";
const PERCENT_ENCODED_UTF8 = "percent-encoded-utf-8";
const SIGN_IN_PATH = "/signin-with-chatgpt";
const SIGN_OUT_PATH = "/signout-with-chatgpt";
const CALLBACK_PATH = "/callback";

export async function getChatGPTUser(): Promise<ChatGPTUser | null> {
  const requestHeaders = await headers();
  if(usesStaffCodes()){
    const host=requestHeaders.get('host')?.split(':')[0];
    const cookie=requestHeaders.get('cookie');
    const local=['localhost','127.0.0.1'].includes(host||'');
    return readStaffUser(staffToken(cookie)||(local?cookieToken(cookie,'petsina_staff_local'):''));
  }
  if(usesCloudflareAccess()){
    if(!env.CF_ACCESS_TEAM_DOMAIN||!env.CF_ACCESS_AUD)return null;
    const cookie=requestHeaders.get('cookie')?.split(';').map(v=>v.trim()).find(v=>v.startsWith('CF_Authorization='))?.slice('CF_Authorization='.length);
    return verifyAccess(requestHeaders.get('cf-access-jwt-assertion')||cookie||'',env.CF_ACCESS_TEAM_DOMAIN,env.CF_ACCESS_AUD);
  }
  if(usesStandaloneAuth())return null;
  const userId = requestHeaders.get(USER_ID_HEADER);
  const email = requestHeaders.get(USER_EMAIL_HEADER);
  if (!userId || !email) return null;

  const encodedFullName = requestHeaders.get(USER_FULL_NAME_HEADER);
  const fullName =
    encodedFullName &&
    requestHeaders.get(USER_FULL_NAME_ENCODING_HEADER) === PERCENT_ENCODED_UTF8
      ? safeDecodeURIComponent(encodedFullName)
      : null;

  return {
    userId,
    displayName: fullName ?? email,
    email,
    fullName,
  };
}

export async function requireChatGPTUser(
  returnTo: string,
): Promise<ChatGPTUser> {
  const user = await getChatGPTUser();
  if (user) return user;

  redirect(chatGPTSignInPath(returnTo));
}

export function chatGPTSignInPath(returnTo: string): string {
  if(usesStandaloneAuth())return '/clinica';
  const safeReturnTo = safeRelativeReturnPath(returnTo);
  return `${SIGN_IN_PATH}?return_to=${encodeURIComponent(safeReturnTo)}`;
}

export function chatGPTSignOutPath(returnTo = "/"): string {
  if(usesCloudflareAccess())return '/cdn-cgi/access/logout';
  const safeReturnTo = safeRelativeReturnPath(returnTo);
  return `${SIGN_OUT_PATH}?return_to=${encodeURIComponent(safeReturnTo)}`;
}

function safeRelativeReturnPath(value: string): string {
  if (!value.startsWith("/") || value.startsWith("//")) return "/";

  let url: URL;
  try {
    url = new URL(value, "https://app.local");
  } catch {
    return "/";
  }
  if (url.origin !== "https://app.local") return "/";
  if (isReservedAuthPath(url.pathname)) return "/";

  return `${url.pathname}${url.search}${url.hash}`;
}

function isReservedAuthPath(pathname: string): boolean {
  return (
    pathname === SIGN_IN_PATH ||
    pathname === SIGN_OUT_PATH ||
    pathname === CALLBACK_PATH
  );
}

function safeDecodeURIComponent(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}
