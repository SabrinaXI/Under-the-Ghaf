import { t } from '../i18n/index.js'
import { ChatIcon, SaveIcon, SunIcon } from './Illustrations.jsx'

const TABS = [
  { id: 'today', Icon: SunIcon },
  { id: 'savings', Icon: SaveIcon },
  { id: 'ask', Icon: ChatIcon, soon: true },
]

export default function BottomNav({ active, onChange }) {
  return (
    <nav className="bottom-nav" aria-label="Main">
      {TABS.map(({ id, Icon, soon }) => (
        <button
          key={id}
          type="button"
          className={`nav-btn${active === id ? ' active' : ''}`}
          aria-current={active === id ? 'page' : undefined}
          onClick={() => onChange(id)}
        >
          <span className="nav-icon">
            <Icon />
            {soon && <span className="nav-dot" aria-hidden="true" />}
          </span>
          {t(`nav.${id}`)}
        </button>
      ))}
    </nav>
  )
}
