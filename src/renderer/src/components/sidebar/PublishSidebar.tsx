import { BookCheck, CheckCircle2, Circle, FileText, Sparkles } from 'lucide-react'
import type { BookSection, BookSectionKind, BookSectionPlacement, CoverFit, CoverFrame } from '@shared/types'
import {
  BOOK_SECTION_ORDER,
  DEFAULT_COVER_FRAME,
  normalizeCoverFrame,
  formatNumber,
  getManuscriptScenes,
  getManuscriptChapters,
  getProjectWordCount
} from '@shared/project'
import { useAppStore } from '../../store/useAppStore'
import { useT } from '../../i18n'
import { CoverUpload } from '../ui/Form'

function placementValue(section?: BookSection): string {
  return section?.placement?.at === 'back' ? 'back' : 'front'
}

function parsePlacement(value: string): BookSectionPlacement {
  return value === 'back' ? { at: 'back' } : { at: 'front' }
}

export function PublishSidebar() {  const t = useT()
  const project = useAppStore((state) => state.project)
  const updateProjectMeta = useAppStore((state) => state.updateProjectMeta)
  const coverPage = useAppStore((state) => state.publishCoverPage)
  if (!project) return null

  const sections = project.bookSections || []
  const sectionFor = (kind: BookSectionKind): BookSection | undefined => sections.find((section) => section.kind === kind)
  const updateSection = (kind: BookSectionKind, patch: Partial<BookSection>): void => {
    const current = sections
    const existing = current.find((section) => section.kind === kind)
    const next = existing
      ? current.map((section) => (section.kind === kind ? { ...section, ...patch } : section))
      : [
          ...current,
          {
            id: `section-${kind}`,
            kind,
            title: t(`publish.sectionKind.${kind}`),
            body: '',
            enabled: true,
            ...patch
          }
        ]
    updateProjectMeta({ bookSections: next })
  }
  const frame = normalizeCoverFrame(project.coverFrame)
  const updateFrame = (patch: Partial<CoverFrame>): void => {
    updateProjectMeta({ coverFrame: normalizeCoverFrame({ ...frame, ...patch }) })
  }
  const scenes = getManuscriptScenes(project)
  const chapters = getManuscriptChapters(project)
  const words = getProjectWordCount(project)
  const finalized = scenes.filter((scene) => scene.status === 'final').length
  const checks = [
    { label: t('publish.sidebar.check.synopsis'), done: Boolean(project.synopsis.trim()) },
    { label: t('publish.sidebar.check.chapters'), done: chapters.length > 0 },
    { label: t('publish.sidebar.check.scenes'), done: scenes.some((scene) => scene.wordCount > 0) },
    { label: t('publish.sidebar.check.final'), done: finalized > 0 },
    { label: t('publish.sidebar.check.goal'), done: words >= project.wordGoal }
  ]

  return (
    <>
      <div className="sidebar-scroll publish-sidebar">
        <div className="publish-summary-card">
          <CoverUpload
            compact
            value={project.coverImage || ''}
            color={project.coverColor}
            title={project.title}
            author={project.author}
            width={48}
            height={65}
            onChange={(coverImage) => updateProjectMeta({ coverImage })}
          />
          <div className="publish-summary-info">
            <strong>{project.title}</strong>
            <span>{project.author || t('common.authorUndefined')}</span>
            <span>{project.genre}</span>
          </div>
        </div>
        {project.coverImage && coverPage && (
          <div className="publish-cover-frame">
            <div className="sidebar-section-label">{t('publish.sidebar.coverFrame')}</div>
            <div className="cover-frame-row">
              <label>{t('publish.sidebar.mode')}</label>
              <select
                className="select sm"
                value={frame.fit}
                onChange={(event) => updateFrame({ fit: event.target.value as CoverFit })}
              >
                <option value="cover">{t('publish.sidebar.fitCover')}</option>
                <option value="contain">{t('publish.sidebar.fitContain')}</option>
                <option value="fill">{t('publish.sidebar.fitFill')}</option>
              </select>
            </div>
            <div className="cover-frame-row">
              <label>{t('publish.sidebar.zoom')}</label>
              <input
                type="range"
                min={1}
                max={3}
                step={0.05}
                value={frame.zoom}
                onChange={(event) => updateFrame({ zoom: Number(event.target.value) })}
              />
              <span className="cover-frame-value">{frame.zoom.toFixed(2)}×</span>
            </div>
            <div className="cover-frame-row">
              <label>{t('publish.sidebar.horizontal')}</label>
              <input
                type="range"
                min={-100}
                max={100}
                step={1}
                value={frame.offsetX}
                onChange={(event) => updateFrame({ offsetX: Number(event.target.value) })}
              />
              <span className="cover-frame-value">{frame.offsetX}%</span>
            </div>
            <div className="cover-frame-row">
              <label>{t('publish.sidebar.vertical')}</label>
              <input
                type="range"
                min={-100}
                max={100}
                step={1}
                value={frame.offsetY}
                onChange={(event) => updateFrame({ offsetY: Number(event.target.value) })}
              />
              <span className="cover-frame-value">{frame.offsetY}%</span>
            </div>
            <button className="btn sm cover-frame-reset" onClick={() => updateFrame(DEFAULT_COVER_FRAME)}>
              {t('publish.sidebar.resetFrame')}
            </button>
          </div>
        )}
        <div className="publish-stat-grid">
          <div>
            <span>{formatNumber(words)}</span>
            <small>{t('common.words')}</small>
          </div>
          <div>
            <span>{chapters.length}</span>
            <small>{t('common.chapters')}</small>
          </div>
          <div>
            <span>{scenes.length}</span>
            <small>{t('common.scenes')}</small>
          </div>
          <div>
            <span>{finalized}</span>
            <small>{t('publish.sidebar.final')}</small>
          </div>
        </div>
        <div className="sidebar-section-label">{t('publish.sidebar.readiness')}</div>
        <div className="publish-checklist">
          {checks.map((check) => (
            <div className={`publish-check ${check.done ? 'done' : ''}`} key={check.label}>
              {check.done ? <CheckCircle2 size={14} /> : <Circle size={14} />}
              <span>{check.label}</span>
            </div>
          ))}
        </div>
        <div className="sidebar-section-label">{t('publish.sections')}</div>
        <div className="publish-sections">
          {BOOK_SECTION_ORDER.map((kind) => {
            const section = sectionFor(kind)
            return (
              <div className={`publish-section-item ${section?.enabled ? 'active' : ''}`} key={kind}>
                <label className="publish-section-head">
                  <input
                    type="checkbox"
                    checked={Boolean(section?.enabled)}
                    onChange={(event) => updateSection(kind, { enabled: event.target.checked })}
                  />
                  <span>{t(`publish.sectionKind.${kind}`)}</span>
                </label>
                <textarea
                  className="publish-section-body"
                  rows={2}
                  placeholder={`${t('publish.sidebar.sectionBodyPrefix')} ${t(`publish.sectionKind.${kind}`).toLowerCase()}...`}
                  value={section?.body || ''}
                  onChange={(event) => updateSection(kind, { body: event.target.value })}
                />
                <div className="publish-section-order">
                  <select
                    className="select sm publish-section-placement"
                    value={placementValue(section)}
                    onChange={(event) => updateSection(kind, { placement: parsePlacement(event.target.value) })}
                    disabled={!section?.enabled}
                  >
                    <option value="front">{t('publish.sidebar.placementFront')}</option>
                    <option value="back">{t('publish.sidebar.placementBack')}</option>
                  </select>
                  <input
                    className="input sm publish-section-order-input"
                    type="number"
                    min={0}
                    step={1}
                    title={t('publish.sidebar.sectionOrder')}
                    aria-label={t('publish.sidebar.sectionOrder')}
                    placeholder={t('publish.sidebar.sectionOrder')}
                    value={section?.order ?? ''}
                    onChange={(event) => updateSection(kind, { order: event.target.value === '' ? undefined : Number(event.target.value) })}
                    disabled={!section?.enabled}
                  />
                </div>
              </div>
            )
          })}
        </div>
        <div className="sidebar-note-card">
          <div className="sidebar-note-head">
            <Sparkles size={12} />
            <span>{t('publish.sidebar.tip')}</span>
          </div>
          <p>{t('publish.sidebar.tipText')}</p>
        </div>
      </div>
      <div className="sidebar-footer">
        <div className="goal-line">
          <span><BookCheck size={12} style={{ verticalAlign: -2, marginRight: 4 }} />{t('editor.dashboard.manuscript')}</span>
          <span className="goal-value">{Math.round((finalized / Math.max(1, scenes.length)) * 100)}% {t('publish.sidebar.finalized')}</span>
        </div>
        <div className="goal-track">
          <div className="goal-fill" style={{ width: `${(finalized / Math.max(1, scenes.length)) * 100}%` }} />
        </div>
        <div className="sidebar-footer-meta">
          <span><FileText size={10} /> {scenes.length - finalized} {t('publish.sidebar.pending')}</span>
          <span>{project.language}</span>
        </div>
      </div>
    </>
  )
}
