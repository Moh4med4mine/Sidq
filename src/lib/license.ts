export const PRO_LICENSE_HASH = 'a66a1c54f9a586845865385378147730224d26b4a444345373859603423494164';
export const PRO_CHECKOUT_URL = 'https://payhip.com/b/YFSfR';

export async function hashLicenseKey(key: string): Promise<string> {
  const normalized = key.trim().toUpperCase();
  const buffer = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(normalized));
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function verifyLicenseKey(key: string): Promise<boolean> {
  const hash = await hashLicenseKey(key);
  return hash === PRO_LICENSE_HASH;
}
