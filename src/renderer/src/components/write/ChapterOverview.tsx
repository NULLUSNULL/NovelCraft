import { ArrowRight, BookOpen, FilePlus2, MapPin, UsersRound } from 'lucide-react'
import type { DocumentNode } from '@shared/types'
import { formatNumber, getChapterScenes, getStatusLabel, stripHtml } from '@shared/project'
import { useAppStore } from '../../store/useAppStore'
import { useT } from '../../i18n'

export function ChapterOverview({ chapter }: { chapter: DocumentNode }) {
  const t = useT()
  const project = useAppStore((state) => state.project)
  const updateNode = useAppStore((state) => state.updateNode)
  const addScene = useAppStore((state) => state.addScene)
  const selectDocument = useAppStore((state) => state.selectDocument)
  if (!project) return null
  const scenes = getChapterScenes(project, chapter.id)
  const words = scenes.reduce((total, scene) => total + scene.wordCount, 0)
  const finalScenes = scenes.filter((scene) => scene.status === 'final').length
  const povs = Array.from(new Set(scenes.map((scene) => scene.pov).filter(Boolean)))
    .map((id) => project.characters.find((character) => character.id === id)?.name)
    .filter(Boolean)
  const locations = Array.from(new Set(scenes.map((scene) => scene.locationId).filter(Boolean)))
    .map((id) => project.locations.find((location) => location.id === id)?.name)
    .filter(Boolean)

  return (
    <div className="chapter-page">
      <div className="chapter-inner">
        <div className="doc-breadcrumb">
          <BookOpen size={12} />
          <span>{t('editor.dashboard.manuscript')}</span>
          <span className="breadcrumb-sep">/</span>
          <span>{t('editor.dashboard.chapter')}</span>
        </div>
        <input
          className="title-input chapter-title-input"
          value={chapter.title}
          onChange={(event) => updateNode(chapter.id, { title: event.target.value })}
          aria-label={t('editor.chapter.titleAria')}
        />
        <textarea
          className="chapter-summary-input"
          value={chapter.summary}
          onChange={(event) => updateNode(chapter.id, { summary: event.target.value })}
          placeholder={t('editor.chapter.summaryPlaceholder')}
          rows={2}
        />
        <div className="chapter-meta-row">
          <span className="chip">{formatNumber(words)} {t('common.words')}</span>
          <span className="chip">{scenes.length} {t('common.scenes')}</span>
          <span className="chip green">{finalScenes} {t('editor.chapter.finalized')}</span>
          {povs.length > 0 && (
            <span className="chapter-meta-detail">
              <UsersRound size={12} /> POV: {povs.join(', ')}
            </span>
          )}
          {locations.length > 0 && (
            <span className="chapter-meta-detail">
              <MapPin size={12} /> {locations.slice(0, 2).join(', ')}
            </span>
          )}
        </div>

        <div className="chapter-outline-head">
          <div>
            <div className="card-eyebrow">{t('editor.chapter.outline')}</div>
            <h2>{t('editor.chapter.scenesTitle')}</h2>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => addScene(chapter.id)}>
            <FilePlus2 size={13} />
            {t('editor.chapter.newScene')}
          </button>
        </div>

        <div className="scene-card-list">
          {scenes.map((scene, index) => {
            const pov = project.characters.find((character) => character.id === scene.pov)
            const location = project.locations.find((item) => item.id === scene.locationId)
            return (
              <button
                className="scene-card"
                key={scene.id}
                onClick={() => selectDocument(scene.id)}
              >
                <span className="scene-card-index">{String(index + 1).padStart(2, '0')}</span>
                <span className="scene-card-main">
                  <span className="scene-card-top">
                    <span className="scene-card-title">{scene.title}</span>
                    <span className={`chip status-chip-${scene.status}`}>{getStatusLabel(scene.status)}</span>
                  </span>
                  <span className="scene-card-summary">
                    {scene.summary || stripHtml(scene.content).slice(0, 150) || t('editor.chapter.emptySummary')}
                  </span>
                  <span className="scene-card-meta">
                    <span>{formatNumber(scene.wordCount)} {t('common.words')}</span>
                    {pov && <span>POV: {pov.name}</span>}
                    {location && <span>{location.name}</span>}
                    {scene.storyDate && <span>{scene.storyDate}{scene.storyTime ? ` · ${scene.storyTime}` : ''}</span>}
                  </span>
                </span>
                <span className="scene-card-progress">
                  <span className="scene-card-bar">
                    <span style={{ width: `${Math.min(100, scene.wordGoal ? (scene.wordCount / scene.wordGoal) * 100 : scene.wordCount > 0 ? 100 : 0)}%` }} />
                  </span>
                  {scene.wordGoal > 0 && <span className="faint">{scene.wordCount}/{scene.wordGoal}</span>}
                </span>
                <ArrowRight size={15} className="scene-card-arrow" />
              </button>
            )
          })}
          {!scenes.length && (
            <button className="scene-card scene-card-empty" onClick={() => addScene(chapter.id)}>
              <FilePlus2 size={19} />
              <span>
                <strong>{t('editor.chapter.firstScenePrefix')}{chapter.title}{t('editor.chapter.firstSceneSuffix')}</strong>
                <small>{t('editor.chapter.firstSceneHint')}</small>
              </span>
            </button>
          )}
        </div>

        <div className="chapter-note">
          <strong>{t('editor.chapter.tipTitle')}</strong>
          <p>{t('editor.chapter.tipText')}</p>
        </div>
      </div>
    </div>
  )
}
