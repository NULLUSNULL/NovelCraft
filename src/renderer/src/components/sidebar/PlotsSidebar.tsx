import { Link2, Network, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { getManuscriptScenes } from '@shared/project'
import { useAppStore } from '../../store/useAppStore'
import { useT } from '../../i18n'

const TYPE_LABEL_KEYS: Record<string, string> = {
  principal: 'plots.type.principal',
  secundaria: 'plots.type.secundaria',
  romance: 'plots.type.romance',
  misterio: 'plots.type.misterio',
  conflicto: 'plots.type.conflicto',
  tema: 'plots.type.tema'
}

export function PlotsSidebar() {
  const t = useT()
  const project = useAppStore((state) => state.project)
  const selectedPlotId = useAppStore((state) => state.selectedPlotId)
  const selectPlot = useAppStore((state) => state.selectPlot)
  const addPlot = useAppStore((state) => state.addPlot)
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    if (!project) return []
    const normalized = query.trim().toLowerCase()
    if (!normalized) return project.plots
    return project.plots.filter((plot) =>
      `${plot.title} ${plot.type} ${plot.status} ${plot.summary} ${plot.tags.join(' ')}`
        .toLowerCase()
        .includes(normalized)
    )
  }, [project, query])

  if (!project) return null
  const sceneCount = getManuscriptScenes(project).length

  return (
    <>
      <div className="sidebar-toolbar">
        <div className="search-box">
          <Search size={13} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('plots.sidebar.search')} />
        </div>
        <button className="icon-btn sm" onClick={() => addPlot()} title={t('plots.sidebar.newPlot')}>
          <Plus size={15} />
        </button>
      </div>
      <div className="sidebar-scroll">
        <div className="sidebar-section-label">{t('plots.sidebar.section')} · {filtered.length}</div>
        <div className="plot-list">
          {filtered.map((plot) => (
            <button
              className={`plot-row ${selectedPlotId === plot.id ? 'selected' : ''}`}
              key={plot.id}
              onClick={() => selectPlot(plot.id)}
            >
              <span className="plot-swatch" style={{ background: plot.color }} />
              <span className="grow">
                <span className="plot-name">{plot.title}</span>
                <span className="plot-meta">
                  <span>{t(TYPE_LABEL_KEYS[plot.type])}</span>
                  <span>·</span>
                  <span>{t(`plots.status.${plot.status}`)}</span>
                  <span>·</span>
                  <span>{plot.sceneIds.length} {t('plots.sidebar.scenesCount')}</span>
                </span>
              </span>
            </button>
          ))}
          {!filtered.length && (
            <div className="sidebar-empty">
              <div className="sidebar-empty-icon">
                <Network size={19} />
              </div>
              <h3>{query ? t('plots.sidebar.noResults') : t('plots.sidebar.empty')}</h3>
              <p>{t('plots.sidebar.emptyHint')}</p>
              {!query && (
                <button className="btn sm mt-12" onClick={() => addPlot()}>
                  <Plus size={12} />
                  {t('plots.sidebar.create')}
                </button>
              )}
            </div>
          )}
        </div>
        <div className="sidebar-note-card">
          <div className="sidebar-note-head">
            <Link2 size={12} />
            <span>{t('plots.sidebar.graphTitle')}</span>
          </div>
          <p>{t('plots.sidebar.graphHint')}</p>
        </div>
      </div>
      <div className="sidebar-footer">
        <div className="goal-line">
          <span>{project.plots.length} {t('plots.sidebar.plotsCount')}</span>
          <span className="goal-value">{sceneCount} {t('plots.sidebar.scenesCount')}</span>
        </div>
        <div className="plot-legend">
          {['principal', 'secundaria', 'romance'].map((type) => (
            <span key={type}>
              <i style={{ background: project.plots.find((plot) => plot.type === type)?.color || 'var(--faint)' }} />
              {t(TYPE_LABEL_KEYS[type])}
            </span>
          ))}
        </div>
      </div>
    </>
  )
}
