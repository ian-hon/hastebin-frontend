export function getCookie(name: string): string | null {
    const match = new RegExp(`(?:^|; )${name}=([^;]*)`).exec(document.cookie);
    return match ? decodeURIComponent(match[1]) : null;
}

export function setCookie(name: string, value: string, hours = 1): void {
    const expires = new Date(Date.now() + (hours * 60 * 60 * 1000)).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Strict`;
}

export function deleteCookie(name: string): void {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/`;
}

export const ADMIN_PASSPHRASE_KEY = 'hb_admin_passphrase';

export const getAdminPassphrase = () => getCookie(ADMIN_PASSPHRASE_KEY);
export const setAdminPassphrase = (value: string) => setCookie(ADMIN_PASSPHRASE_KEY, value);
export const clearAdminPassphrase = () => deleteCookie(ADMIN_PASSPHRASE_KEY);
