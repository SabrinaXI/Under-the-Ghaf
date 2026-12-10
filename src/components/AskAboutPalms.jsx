import { t } from '../i18n/index.js'
import { ChatIcon, MicIcon } from './Illustrations.jsx'

/**
 * "Ask about your palms": PLACEHOLDER ONLY. Nothing is sent anywhere.
 *
 * To plug in a real chat later, pass a `chat` adapter:
 *   chat = {
 *     messages: [{ role: 'user' | 'assistant', text }],
 *     send: async (text, { lang, waterContext }) => void,
 *     busy: boolean,
 *   }
 * and remove the disabled state. `waterContext` should carry today's
 * engine output so answers use the farm's real numbers.
 */
export default function AskAboutPalms({ chat = null }) {
  const enabled = Boolean(chat)
  const messages = chat?.messages ?? []

  return (
    <section className="card ask-card" aria-labelledby="ask-title">
      <div className="ask-head">
        <span className="ask-icon">
          <ChatIcon />
        </span>
        <h2 className="card-title" id="ask-title">
          {t('ask.title')}
        </h2>
        {!enabled && <span className="pill pill-soon">{t('ask.soon')}</span>}
      </div>
      <p className="small">{t('ask.line')}</p>

      <div className={`chat-preview${enabled ? '' : ' is-disabled'}`} aria-hidden={!enabled}>
        {enabled
          ? messages.map((m, i) => (
              <p key={i} className={`bubble ${m.role}`}>
                {m.text}
              </p>
            ))
          : t('ask.examples').map((q) => (
              <p key={q} className="bubble user example">
                {q}
              </p>
            ))}
      </div>

      <form className="chat-input" onSubmit={(e) => e.preventDefault()}>
        <input
          type="text"
          placeholder={t('ask.placeholder')}
          disabled={!enabled}
          aria-label={t('ask.placeholder')}
        />
        <button type="button" className="icon-btn" disabled aria-label="Voice">
          <MicIcon />
        </button>
        <button type="submit" className="btn btn-small" disabled={!enabled}>
          {t('ask.send')}
        </button>
      </form>
    </section>
  )
}
