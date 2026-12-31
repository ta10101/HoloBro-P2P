import type { AppWebsocket } from '@holochain/client'
import { afterEach, describe, expect, it } from 'vitest'
import { hcCreateBookmark, hcListThread, hcSendChat, PassphraseRequiredError } from './holochain'
import { looksEncrypted } from './lib/chatCrypto'
import { setPassphrase } from './lib/passphrases'

/** Records what would be written to the chain and plays it back. */
function fakeClient() {
  const written: Record<string, unknown>[] = []
  const client = {
    callZome: async ({ fn_name, payload }: { fn_name: string; payload: Record<string, unknown> }) => {
      if (fn_name.startsWith('list_')) return written
      written.push(payload)
      return null
    },
  } as unknown as AppWebsocket
  return { client, written }
}
const chat = { thread_id: 'general', body: 'hello', sent_at_ms: 1 }

afterEach(() => {
  setPassphrase('chat', '')
  setPassphrase('bookmark', '')
})

describe('without a passphrase', () => {
  it('writes no chat or bookmark at all', async () => {
    const { client, written } = fakeClient()
    await expect(hcSendChat(client, chat)).rejects.toBeInstanceOf(PassphraseRequiredError)
    await expect(
      hcCreateBookmark(client, { url: 'https://a.test/', title: 'A', created_at_ms: 1 }),
    ).rejects.toBeInstanceOf(PassphraseRequiredError)
    expect(written).toEqual([])
  })
})

describe('with a passphrase', () => {
  it('writes only ciphertext, readable with the same passphrase only', async () => {
    const { client, written } = fakeClient()
    setPassphrase('chat', 'four random words here')
    await hcSendChat(client, chat)
    expect(looksEncrypted(written[0].body as string)).toBe(true)
    expect((await hcListThread(client, 'general'))[0].body).toBe('hello')
    setPassphrase('chat', 'something else')
    expect(looksEncrypted((await hcListThread(client, 'general'))[0].body)).toBe(true)
  })

  it('still shows old messages that were sent unencrypted', async () => {
    const { client, written } = fakeClient()
    written.push({ ...chat, body: 'old plain message' })
    setPassphrase('chat', 'four random words here')
    expect((await hcListThread(client, 'general'))[0].body).toBe('old plain message')
  })

  it('encrypts bookmarks', async () => {
    const { client, written } = fakeClient()
    setPassphrase('bookmark', 'four random words here')
    await hcCreateBookmark(client, { url: 'https://secret.test/', title: 'Secret', created_at_ms: 1 })
    expect(JSON.stringify(written)).not.toMatch(/secret/i)
  })
})
