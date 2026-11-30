const CACHE_CONTROL_NO_STORE = "no-store";
const CONTACT_API_PERMISSIONS_POLICY =
  "camera=(), microphone=(), geolocation=()";
const PERMISSIONS_POLICY =
  "camera=(), microphone=(), geolocation=(), payment=(), usb=()";
const REFERRER_POLICY = "strict-origin-when-cross-origin";
const X_CONTENT_TYPE_OPTIONS = "nosniff";
const X_FRAME_OPTIONS = "DENY";
const X_ROBOTS_TAG = "noindex, nofollow";

const buildAdminContentSecurityPolicy = (
  adminApiDomainName: string,
): string => [
  "default-src 'self'",
  "base-uri 'none'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  `connect-src 'self' https://${adminApiDomainName} https://*.amazoncognito.com`,
  "upgrade-insecure-requests",
].join("; ");

const buildWebsiteContentSecurityPolicy = (
  apiDomainName: string,
): string => [
  "default-src 'self'",
  "base-uri 'none'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://www.googletagmanager.com https://www.google-analytics.com https://region1.google-analytics.com",
  "font-src 'self'",
  `connect-src 'self' https://${apiDomainName} https://www.googletagmanager.com https://www.google-analytics.com https://region1.google-analytics.com`,
  "frame-src https://www.googletagmanager.com",
  "upgrade-insecure-requests",
].join("; ");

export {
  buildAdminContentSecurityPolicy,
  buildWebsiteContentSecurityPolicy,
  CACHE_CONTROL_NO_STORE,
  CONTACT_API_PERMISSIONS_POLICY,
  PERMISSIONS_POLICY,
  REFERRER_POLICY,
  X_CONTENT_TYPE_OPTIONS,
  X_FRAME_OPTIONS,
  X_ROBOTS_TAG,
};
