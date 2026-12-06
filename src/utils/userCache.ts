import { userService } from '../services/userService';
import type { User } from '../types/user';

const cache = new Map<number, User>();
const pending = new Map<number, Promise<User | null>>();

export function getCachedUser(id: number): User | null {
    return cache.get(id) ?? null;
}

export function fetchUserInfo(id: number): Promise<User | null> {
    const hit = cache.get(id);
    if (hit) return Promise.resolve(hit);

    const inflight = pending.get(id);
    if (inflight) return inflight;

    const request = userService
        .getUserById(id)
        .then((user) => {
            if (user) cache.set(id, user);
            return user ?? null;
        })
        .catch(() => null)
        .finally(() => {
            pending.delete(id);
        });

    pending.set(id, request);
    return request;
}