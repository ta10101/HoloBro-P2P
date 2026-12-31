import { Suspense } from 'react'
import { encodeHashToBase64 } from '@holochain/client'
import { HolochainEmptyHint } from '../components/HolochainEmptyHint'
import { PassphraseField } from '../components/PassphraseField'
import type { ChatMessageRow } from '../holochain'
import { looksEncrypted } from '../lib/chatCrypto'
import { usePassphrase } from '../lib/passphrases'
import type { DemoChatLine } from '../lib/holoMirror'
import { IrcDockPanel } from '../app/lazyPanels'

type Props = {
  hc: boolean
  threadId: string
  setThreadId: (t: string) => void
  chatMessages: ChatMessageRow[]
  demoChat: DemoChatLine[]
  chatInput: string
  setChatInput: (s: string) => void
  refreshThread: () => void
  sendChat: () => void
}

export function ChatPanel({
  hc,
  threadId,
  setThreadId,
  chatMessages,
  demoChat,
  chatInput,
  setChatInput,
  refreshThread,
  sendChat,
}: Props) {
  const unlocked = Boolean(usePassphrase('chat'))
  return (
    <section className="panel">
      <h2>P2P chat (Holochain)</h2>
      <HolochainEmptyHint />
      {!hc ? (
        <p className="hint">
          Demo transcript is kept in sync with the last conductor fetch for this thread; reconnect to load live messages.
        </p>
      ) : unlocked ? (
        <p className="hint">
          Messages are encrypted with your passphrase. Everyone in the thread must enter the same one. Agree on it in
          person or in another secure app, never in this chat.
        </p>
      ) : (
        <p className="hint">
          Enter a passphrase to read and send messages. Without one, nothing is sent. Messages sent before without a
          passphrase stay readable to everyone on the network.
        </p>
      )}
      <PassphraseField kind="chat" label="Chat passphrase" />
      <div className="row">
        <label>
          Thread
          <input value={threadId} onChange={(e) => setThreadId(e.target.value)} />
        </label>
        <button type="button" onClick={() => void refreshThread()}>
          Refresh
        </button>
      </div>
      <div className="chat">
        {hc
          ? chatMessages.map((m) => (
              <div key={encodeHashToBase64(m.action_hash)} className="msg">
                <span className="mono">{encodeHashToBase64(m.author).slice(0, 12)}…</span>
                {looksEncrypted(m.body) ? '🔒 Encrypted with a different passphrase, or none is entered' : m.body}
              </div>
            ))
          : demoChat
              .filter((x) => x.thread === threadId)
              .map((m) => (
                <div key={`${m.at}-${m.body.slice(0, 12)}`} className="msg">
                  (offline) {m.body}
                </div>
              ))}
      </div>
      <div className="row">
        <input
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && void sendChat()}
          placeholder="Message…"
        />
        <button type="button" disabled={hc && !unlocked} onClick={() => void sendChat()}>
          Send
        </button>
      </div>
      <Suspense fallback={<p className="muted">Loading IRC…</p>}>
        <IrcDockPanel />
      </Suspense>
    </section>
  )
}
