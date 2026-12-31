/**
 * Chat and bookmark passphrases, typed in by the user while the app runs.
 *
 * They live in memory only and are gone when the app closes. Never read them from `VITE_*` variables:
 * Vite copies those into the built app, where anyone who has the app can read them.
 */
import { useSyncExternalStore } from 'react'

export type PassphraseKind = 'chat' | 'bookmark'

/** Below this the UI warns: ciphertext on the DHT can be attacked by guessing, offline and forever. */
export const RECOMMENDED_PASSPHRASE_LENGTH = 16

const passphrases: Partial<Record<PassphraseKind, string>> = {}
const listeners = new Set<() => void>()

export function getPassphrase(kind: PassphraseKind): string | undefined {
  return passphrases[kind]
}

/** An empty value locks again. */
export function setPassphrase(kind: PassphraseKind, value: string): void {
  passphrases[kind] = value.trim() || undefined
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** The current passphrase; re-renders when it changes. Use it as an effect dependency, never display it. */
export function usePassphrase(kind: PassphraseKind): string | undefined {
  return useSyncExternalStore(subscribe, () => getPassphrase(kind))
}
