import { ChevronLeft, Plus, Trash2 } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { useT } from '../i18n'
import { DocumentTree } from './sidebar/DocumentTree'
import { CodexSidebar } from './sidebar/CodexSidebar'
import { PlotsSidebar } from './sidebar/PlotsSidebar'
import { PublishSidebar } from './sidebar/PublishSidebar'

export function Sidebar() {
  const t = useT()
  const view = useAppStore((state) => state.view)
  const project = useAppStore((state) => state.project)
  const addChapter = useAppStore((state) => state.addChapter)
  const setSidebarOpen = useAppStore((state) => state.setSidebarOpen)
  const setTrashOpen = useAppStore((state) => state.setTrashOpen)

  if (!project) return null

  const config = {
    write: { eyebrow: t('sidebar.write.eyebrow'), title: t('sidebar.write.title'), sub: t('sidebar.write.sub') },
    codex: { eyebrow: t('sidebar.codex.eyebrow'), title: t('sidebar.codex.title'), sub: t('sidebar.codex.sub') },
    plots: { eyebrow: t('sidebar.plots.eyebrow'), title: t('sidebar.plots.title'), sub: t('sidebar.plots.sub') },
    publish: { eyebrow: t('sidebar.publish.eyebrow'), title: t('sidebar.publish.title'), sub: t('sidebar.publish.sub') }
  }[view]

  return (
    <aside className="sidebar">
      <header className="sidebar-header">
        <div>
          <div className="sidebar-eyebrow">{config.eyebrow}</div>
          <h1 className="sidebar-heading">{config.title}</h1>
          <p className="sidebar-sub">{config.sub}</p>
        </div>
        <div className="row">
          {view === 'write' && (
            <button className="icon-btn sm" onClick={() => addChapter()} title={t('sidebar.newChapter')}>
              <Plus size={15} />
            </button>
          )}
          <button
            className="icon-btn sm sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
            title={t('sidebar.hidePanel')}
          >
            <ChevronLeft size={15} />
          </button>
        </div>
      </header>
      {view === 'write' && <DocumentTree />}
      {view === 'codex' && <CodexSidebar />}
      {view === 'plots' && <PlotsSidebar />}
      {view === 'publish' && <PublishSidebar />}
      {view === 'write' && (
        <button className="sidebar-trash-btn" onClick={() => setTrashOpen(true)} title={t('sidebar.openTrash')}>
          <Trash2 size={13} />
          <span>{t('sidebar.trash')}</span>
          {project.trash.length > 0 && <span className="sidebar-trash-count">{project.trash.length}</span>}
        </button>
      )}
    </aside>
  )
}
