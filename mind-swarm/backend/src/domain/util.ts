// Small shared utilities. Kept dependency-free AND browser/WebView-safe so the
// exact same core runs server-side (Node) and on-device (Capacitor WebView).
// Web Crypto is global in Node ≥19 and available in any secure-context WebView
// (Capacitor serves from a localhost origin, which is a secure context).
function uuid(): string {
    const c = (globalThis as { crypto?: Crypto }).crypto;
    if (c && typeof c.randomUUID === 'function') return c.randomUUID();
    // Fallback (very old WebViews): RFC4122-ish from getRandomValues / Math.random.
    const buf = new Uint8Array(16);
    if (c && typeof c.getRandomValues === 'function') c.getRandomValues(buf);
    else for (let i = 0; i < 16; i++) buf[i] = Math.floor(Math.random() * 256);
    buf[6] = (buf[6] & 0x0f) | 0x40;
    buf[8] = (buf[8] & 0x3f) | 0x80;
    const h = [...buf].map((b) => b.toString(16).padStart(2, '0'));
    return `${h[0]}${h[1]}${h[2]}${h[3]}-${h[4]}${h[5]}-${h[6]}${h[7]}-${h[8]}${h[9]}-${h[10]}${h[11]}${h[12]}${h[13]}${h[14]}${h[15]}`;
}

export function newId(prefix: string): string {
    return `${prefix}_${uuid()}`;
}

export function nowIso(): string {
    return new Date().toISOString();
}

export function stamp<T extends { id: string; createdAt: string; updatedAt: string }>(prefix: string, partial: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): T {
    const ts = nowIso();
    return { ...(partial as object), id: newId(prefix), createdAt: ts, updatedAt: ts } as T;
}

export function touch<T extends { updatedAt: string }>(entity: T): T {
    entity.updatedAt = nowIso();
    return entity;
}
