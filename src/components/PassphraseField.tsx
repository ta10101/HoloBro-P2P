import { useState } from 'react'
import {
  RECOMMENDED_PASSPHRASE_LENGTH,
  setPassphrase,
  usePassphrase,
  type PassphraseKind,
} from '../lib/passphrases'

export function PassphraseField({ kind, label }: { kind: PassphraseKind; label: string }) {
  const unlocked = Boolean(usePassphrase(kind))
  const [draft, setDraft] = useState('')

  if (unlocked) {
    return (
      <div className="row">
        <span className="hint">{label}: set until you close the app.</span>
        <button type="button" onClick={() => setPassphrase(kind, '')}>
          Forget
        </button>
      </div>
    )
  }
  const length = draft.trim().length
  return (
    <form
      className="row"
      onSubmit={(e) => {
        e.preventDefault()
        setPassphrase(kind, draft)
        setDraft('')
      }}
    >
      <label>
        {label}
        <input type="password" autoComplete="off" value={draft} onChange={(e) => setDraft(e.target.value)} />
      </label>
      <button type="submit" disabled={length === 0}>
        Use
      </button>
      {length > 0 && length < RECOMMENDED_PASSPHRASE_LENGTH ? (
        <span className="hint">Short passphrases can be guessed. Use several random words.</span>
      ) : null}
    </form>
  )
}
