// Small shared utilities. Kept dependency-free.
import { randomUUID } from 'node:crypto';

export function newId(prefix: string): string {
    return `${prefix}_${randomUUID()}`;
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
