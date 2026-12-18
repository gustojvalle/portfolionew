// Shared device-authorization logic used by both the API route
// (/api/auth/check-device) and the server-rendered /admin page.
//
// IMPORTANT: evaluate authorization against the ORIGINAL incoming request.
// Do not proxy through an internal fetch — on Vercel the internal hop
// rewrites x-forwarded-for to the function's own IP, which breaks the
// IP check.

export interface AuthorizedDevice {
  id: string;
  name: string;
  fingerprint: string;
  ipAddresses: string[];
  userAgent: string;
}

export interface DeviceInfo {
  fingerprint: string;
  ipAddress: string;
  userAgent: string;
  timestamp: number;
}

function getEnvVar(key: string): string | undefined {
  // Works both at build time (import.meta.env) and runtime on Vercel (process.env)
  return (import.meta.env as Record<string, string | undefined>)[key] ?? process.env[key];
}

export function getAuthorizedDevice(): AuthorizedDevice {
  const fingerprint = getEnvVar('AUTHORIZED_DEVICE_FINGERPRINT');
  const ips = getEnvVar('AUTHORIZED_DEVICE_IPS');

  if (fingerprint === undefined) {
    throw new Error('Missing required environment variable: AUTHORIZED_DEVICE_FINGERPRINT');
  }
  if (ips === undefined) {
    throw new Error('Missing required environment variable: AUTHORIZED_DEVICE_IPS');
  }

  return {
    id: getEnvVar('AUTHORIZED_DEVICE_ID') || 'primary-mac',
    name: getEnvVar('AUTHORIZED_DEVICE_NAME') || 'Primary Mac',
    fingerprint,
    ipAddresses: ips.split(',').map((ip) => ip.trim()).filter(Boolean),
    userAgent: getEnvVar('AUTHORIZED_DEVICE_USER_AGENT') || '',
  };
}

export function generateDeviceFingerprint(request: Request): string {
  const headers = request.headers;
  const userAgent = headers.get('user-agent') || '';
  const acceptLanguage = headers.get('accept-language') || '';
  const acceptEncoding = headers.get('accept-encoding') || '';

  return btoa(
    `${userAgent}|${acceptLanguage}|${acceptEncoding}|${headers.get('sec-ch-ua') || ''}`
  ).replace(/[^a-zA-Z0-9]/g, '').substring(0, 32);
}

export function getClientIP(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');
  const cfConnectingIP = request.headers.get('cf-connecting-ip');

  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  if (realIP) {
    return realIP;
  }
  if (cfConnectingIP) {
    return cfConnectingIP;
  }

  return 'unknown';
}

export function getDeviceInfo(request: Request): DeviceInfo {
  return {
    fingerprint: generateDeviceFingerprint(request),
    ipAddress: getClientIP(request),
    userAgent: request.headers.get('user-agent') || '',
    timestamp: Date.now(),
  };
}

export function isDeviceAuthorized(request: Request): boolean {
  const device = getAuthorizedDevice();
  const info = getDeviceInfo(request);

  // An empty value for a check means "allow any".
  const fingerprintMatch = device.fingerprint === '' || device.fingerprint === info.fingerprint;
  const ipMatch = device.ipAddresses.length === 0 || device.ipAddresses.includes(info.ipAddress);
  const userAgentMatch = device.userAgent === '' || info.userAgent.includes(device.userAgent);

  return fingerprintMatch && ipMatch && userAgentMatch;
}
