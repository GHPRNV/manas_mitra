/**
 * Client-side rate limiter and caching utilities to reduce Gemini API usage
 * on the free tier (15 RPM / 1500 RPD).
 */

// --- Simple in-memory + localStorage cache ---

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const CACHE_PREFIX = 'manasmitra_cache_';

export function getCached<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const entry: CacheEntry<T> = JSON.parse(raw);
    if (Date.now() > entry.expiresAt) {
      localStorage.removeItem(CACHE_PREFIX + key);
      return null;
    }
    return entry.value;
  } catch {
    return null;
  }
}

export function setCache<T>(key: string, value: T, ttlMs: number): void {
  if (typeof window === 'undefined') return;
  try {
    const entry: CacheEntry<T> = {
      value,
      expiresAt: Date.now() + ttlMs,
    };
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(entry));
  } catch {
    // localStorage full or unavailable — silently ignore
  }
}

// --- Request throttle ---

const lastCallTimestamps: Record<string, number> = {};

/**
 * Returns true if the call should be allowed, false if throttled.
 * @param key   Unique identifier for this call type
 * @param minIntervalMs  Minimum ms between calls (default 4 000 = 4s → ~15 RPM)
 */
export function shouldAllowCall(key: string, minIntervalMs = 4000): boolean {
  const now = Date.now();
  const last = lastCallTimestamps[key] ?? 0;
  if (now - last < minIntervalMs) {
    return false;
  }
  lastCallTimestamps[key] = now;
  return true;
}

/**
 * Wait until the next call is allowed (non-blocking sleep-based throttle).
 */
export async function waitForThrottle(key: string, minIntervalMs = 4000): Promise<void> {
  const now = Date.now();
  const last = lastCallTimestamps[key] ?? 0;
  const wait = minIntervalMs - (now - last);
  if (wait > 0) {
    await new Promise((r) => setTimeout(r, wait));
  }
  lastCallTimestamps[key] = Date.now();
}

// --- Fallback affirmations (zero API cost) ---

export const FALLBACK_AFFIRMATIONS = [
  "You are worthy of love and happiness, just as you are.",
  "Every day is a new opportunity to grow and learn.",
  "You have the strength to overcome any challenge that comes your way.",
  "Your feelings are valid, and it's okay to take things one step at a time.",
  "You are making progress, even when it doesn't feel like it.",
  "The world is a better place because you are in it.",
  "It's okay to rest. You don't have to earn your right to take a break.",
  "You are braver than you believe and stronger than you seem.",
  "Small steps still move you forward. Keep going.",
  "You deserve kindness — especially from yourself.",
  "Your story matters, and so do you.",
  "Difficult times build resilience. You've got this.",
  "Take a deep breath. This moment will pass.",
  "You are enough, exactly as you are right now.",
  "Believe in the person you are becoming.",
];

export function getRandomFallbackAffirmation(): string {
  return FALLBACK_AFFIRMATIONS[Math.floor(Math.random() * FALLBACK_AFFIRMATIONS.length)];
}
