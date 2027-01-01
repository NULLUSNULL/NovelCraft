import { BookOpen, Feather, Network, Settings, UsersRound } from 'lucide-react'
import type { AppView } from '@shared/types'
import { useAppStore } from '../store/useAppStore'
import { useT } from '../i18n'

const NAV_ITEMS: Array<{ view: AppView; labelKey: string; icon: typeof Feather }> = [
  { view: 'write', labelKey: 'rail.manuscript', icon: Feather },
  { view: 'codex', labelKey: 'rail.codex', icon: UsersRound },
  { view: 'plots', labelKey: 'rail.plots', icon: Network },
  { view: 'publish', labelKey: 'rail.publish', icon: BookOpen }
]

export function Rail() {
  const view = useAppStore((state) => state.view)
  const setView = useAppStore((state) => state.setView)
  const setSettingsOpen = useAppStore((state) => state.setSettingsOpen)
  const t = useT()

  return (
    <nav className="rail" aria-label={t('rail.nav')}>
      <div className="rail-nav">
        {NAV_ITEMS.map(({ view: itemView, labelKey, icon: Icon }) => (
          <button
            key={itemView}
            className={`rail-btn ${view === itemView ? 'active' : ''}`}
            onClick={() => setView(itemView)}
            title={t(labelKey)}
            aria-label={t(labelKey)}
            aria-current={view === itemView ? 'page' : undefined}
          >
            <Icon size={18} strokeWidth={1.9} />
          </button>
        ))}
      </div>
      <div className="rail-spacer" />
      <button className="rail-btn" onClick={() => setSettingsOpen(true)} title={t('rail.settings')} aria-label={t('rail.settings')}>
        <Settings size={18} strokeWidth={1.9} />
      </button>
    </nav>
  )
}
