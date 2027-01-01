import { useMemo } from 'react'
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  FileText,
  MapPin,
  NotebookPen,
  Sparkles,
  Target,
  UserRound,
  X
} from 'lucide-react'
import type { ChapterKind, DocumentNode } from '@shared/types'
import {
  formatNumber,
  getChapterScenes,
  getChapterKind,
  getStatusLabel
} from '@shared/project'
import { useAppStore } from '../store/useAppStore'
import { useT } from '../i18n'
import { AiAssistant } from './AiAssistant'
import { ColorPicker, Field, MultiSelect, TagInput } from './ui/Form'
import { Switch } from './ui/Modal'

function InspectorSection({ title, children, icon }: { title: string; children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <section className="inspector-section">
      <div className="inspector-section-head">
        {icon}
        <h3>{title}</h3>
      </div>
      {children}
    </section>
  )
}

function SceneInspector({ node }: { node: DocumentNode }) {
  const t = useT()
  const project = useAppStore((state) => state.project)
  const updateNode = useAppStore((state) => state.updateNode)
  const selectDocument = useAppStore((state) => state.selectDocument)
  if (!project) return null
  const chapter = project.nodes[node.parentId]
  const characterOptions = project.characters.map((character) => ({
    id: character.id,
    label: character.name,
    sub: character.role,
    color: character.color
  }))
  const locationOptions = project.locations.map((location) => ({
    id: location.id,
    label: location.name,
    sub: location.type,
    color: location.color
  }))
  const plotOptions = project.plots.map((plot) => ({
    id: plot.id,
    label: plot.title,
    sub: plot.type,
    color: plot.color
  }))
  const itemOptions = project.items.map((item) => ({
    id: item.id,
    label: item.name,
    sub: item.type,
    color: item.color
  }))

  return (
    <div className="inspector-scroll">
      <InspectorSection title={t('inspector.sceneMetadata')} icon={<FileText size={13} />}>
        <Field label={t('inspector.status')}>
          <div className="status-pills">
            {(['idea', 'outline', 'draft', 'revised', 'final'] as const).map((status) => (
              <button
                key={status}
                className={node.status === status ? 'active' : ''}
                onClick={() => updateNode(node.id, { status })}
              >
                <span className={`status-dot ${status}`} />
                {getStatusLabel(status)}
              </button>
            ))}
          </div>
        </Field>
        <Field label={t('inspector.summary')}>
          <textarea
            className="textarea sm"
            value={node.summary}
            onChange={(event) => updateNode(node.id, { summary: event.target.value })}
            placeholder={t('inspector.sceneSummaryPlaceholder')}
            rows={3}
          />
        </Field>
        <Field label={t('inspector.chapterLabel')}>
          <button className="inspector-chapter-link" onClick={() => chapter && selectDocument(chapter.id)}>
            <BookOpen size={12} />
            <span>{chapter?.title || t('inspector.noChapter')}</span>
            <ArrowRight size={12} />
          </button>
        </Field>
      </InspectorSection>

      <InspectorSection title={t('inspector.links')} icon={<Sparkles size={13} />}>
        <Field label={t('inspector.pov')}>
          <MultiSelect
            options={characterOptions}
            value={node.pov ? [node.pov] : []}
            onChange={(next) => updateNode(node.id, { pov: next[0] || '' })}
            placeholder={t('inspector.noPov')}
            compact
          />
        </Field>
        <Field label={t('inspector.location')}>
          <MultiSelect
            options={locationOptions}
            value={node.locationId ? [node.locationId] : []}
            onChange={(next) => updateNode(node.id, { locationId: next[0] || '' })}
            placeholder={t('inspector.noLocation')}
            compact
          />
        </Field>
        <Field label={t('inspector.characters')}>
          <MultiSelect
            options={characterOptions}
            value={node.characterIds}
            onChange={(characterIds) => updateNode(node.id, { characterIds })}
            placeholder={t('inspector.addCharacters')}
            compact
          />
        </Field>
        <Field label={t('inspector.plots')}>
          <MultiSelect
            options={plotOptions}
            value={node.plotIds}
            onChange={(plotIds) => updateNode(node.id, { plotIds })}
            placeholder={t('inspector.linkPlots')}
            compact
          />
        </Field>
        <Field label={t('inspector.items')}>
          <MultiSelect
            options={itemOptions}
            value={node.itemIds}
            onChange={(itemIds) => updateNode(node.id, { itemIds })}
            placeholder={t('inspector.linkItems')}
            compact
          />
        </Field>
      </InspectorSection>

      <InspectorSection title={t('inspector.dramaticTension')} icon={<Target size={13} />}>
        <Field label={t('inspector.sceneGoal')}>
          <textarea className="textarea sm" value={node.goal} onChange={(event) => updateNode(node.id, { goal: event.target.value })} rows={2} placeholder={t('inspector.sceneGoalPlaceholder')} />
        </Field>
        <Field label={t('inspector.conflict')}>
          <textarea className="textarea sm" value={node.conflict} onChange={(event) => updateNode(node.id, { conflict: event.target.value })} rows={2} placeholder={t('inspector.conflictPlaceholder')} />
        </Field>
        <Field label={t('inspector.outcome')}>
          <textarea className="textarea sm" value={node.outcome} onChange={(event) => updateNode(node.id, { outcome: event.target.value })} rows={2} placeholder={t('inspector.outcomePlaceholder')} />
        </Field>
      </InspectorSection>

      <InspectorSection title={t('inspector.temporality')} icon={<CalendarDays size={13} />}>
        <div className="field-row">
          <Field label={t('inspector.date')}>
            <input className="input sm" type="date" value={node.storyDate} onChange={(event) => updateNode(node.id, { storyDate: event.target.value })} />
          </Field>
          <Field label={t('inspector.time')}>
            <input className="input sm" type="time" value={node.storyTime} onChange={(event) => updateNode(node.id, { storyTime: event.target.value })} />
          </Field>
        </div>
        <Field label={t('inspector.wordGoal')} hint={node.wordGoal > 0 ? `${formatNumber(node.wordCount)} ${t('editor.view.ofGoal')} ${formatNumber(node.wordGoal)} ${t('common.words')}` : t('inspector.noGoal')}>
          <input
            className="input sm"
            type="number"
            min={0}
            step={100}
            value={node.wordGoal || ''}
            onChange={(event) => updateNode(node.id, { wordGoal: Number(event.target.value) || 0 })}
            placeholder={t('inspector.wordGoalPlaceholder')}
          />
        </Field>
      </InspectorSection>

      <InspectorSection title={t('inspector.tags')}>
        <TagInput value={node.tags} onChange={(tags) => updateNode(node.id, { tags })} />
      </InspectorSection>
    </div>
  )
}

function ChapterInspector({ node }: { node: DocumentNode }) {
  const t = useT()
  const project = useAppStore((state) => state.project)
  const updateNode = useAppStore((state) => state.updateNode)
  const selectDocument = useAppStore((state) => state.selectDocument)
  if (!project) return null
  const scenes = getChapterScenes(project, node.id)
  const words = scenes.reduce((total, scene) => total + scene.wordCount, 0)
  return (
    <div className="inspector-scroll">
      <InspectorSection title={t('inspector.chapter')} icon={<BookOpen size={13} />}>
        <Field label={t('inspector.sectionType')} hint={t('inspector.sectionTypeHint')}>
          <select
            className="input"
            value={getChapterKind(node)}
            onChange={(event) => updateNode(node.id, { chapterKind: event.target.value as ChapterKind })}
          >
            <option value="chapter">{t('inspector.sectionType.chapter')}</option>
            <option value="prologue">{t('inspector.sectionType.prologue')}</option>
            <option value="epilogue">{t('inspector.sectionType.epilogue')}</option>
            <option value="special">{t('inspector.sectionType.special')}</option>
          </select>
        </Field>
        <Field label={t('inspector.summary')}>
          <textarea
            className="textarea sm"
            value={node.summary}
            onChange={(event) => updateNode(node.id, { summary: event.target.value })}
            rows={4}
            placeholder={t('inspector.chapterSummaryPlaceholder')}
          />
        </Field>
        <div className="inspector-stat-grid">
          <div>
            <span>{scenes.length}</span>
            <small>{t('common.scenes')}</small>
          </div>
          <div>
            <span>{formatNumber(words)}</span>
            <small>{t('common.words')}</small>
          </div>
        </div>
      </InspectorSection>
      <InspectorSection title={t('inspector.scenes')}>
        <div className="inspector-scene-list">
          {scenes.map((scene, index) => (
            <button key={scene.id} onClick={() => selectDocument(scene.id)}>
              <span className="inspector-scene-index">{index + 1}</span>
              <span className="grow">
                <span className="inspector-scene-title">{scene.title}</span>
                <span className="inspector-scene-meta">{scene.status} · {formatNumber(scene.wordCount)} {t('common.words')}</span>
              </span>
              <ArrowRight size={12} />
            </button>
          ))}
          {!scenes.length && <p className="form-empty-text">{t('inspector.noScenes')}</p>}
        </div>
      </InspectorSection>
    </div>
  )
}

function NoteInspector({ node }: { node: DocumentNode }) {
  const t = useT()
  const updateNode = useAppStore((state) => state.updateNode)
  return (
    <div className="inspector-scroll">
      <InspectorSection title={t('inspector.researchNote')} icon={<NotebookPen size={13} />}>
        <Field label={t('inspector.summary')}>
          <textarea className="textarea sm" value={node.summary} onChange={(event) => updateNode(node.id, { summary: event.target.value })} rows={3} placeholder={t('inspector.noteSummaryPlaceholder')} />
        </Field>
        <div className="setting-row" style={{ padding: '10px 0' }}>
          <div className="setting-info">
            <div className="setting-title">{t('inspector.pinNote')}</div>
            <div className="setting-desc">{t('inspector.pinNoteDesc')}</div>
          </div>
          <Switch checked={node.pinned} onChange={(pinned) => updateNode(node.id, { pinned })} />
        </div>
        <Field label={t('inspector.color')}>
          <ColorPicker value={node.noteColor} onChange={(noteColor) => updateNode(node.id, { noteColor })} />
        </Field>
        <Field label={t('inspector.tags')}>
          <TagInput value={node.tags} onChange={(tags) => updateNode(node.id, { tags })} />
        </Field>
      </InspectorSection>
      <InspectorSection title={t('inspector.activity')}>
        <div className="inspector-timeline">
          <div>
            <span />
            <p>{t('inspector.createdOn')} {new Date(node.createdAt).toLocaleDateString('es-ES')}</p>
          </div>
          <div>
            <span />
            <p>{t('inspector.lastEdit')} {new Date(node.updatedAt).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
          </div>
        </div>
      </InspectorSection>
    </div>
  )
}

export function Inspector() {
  const t = useT()
  const project = useAppStore((state) => state.project)
  const view = useAppStore((state) => state.view)
  const selectedDocumentId = useAppStore((state) => state.selectedDocumentId)
  const inspectorTab = useAppStore((state) => state.inspectorTab)
  const setInspectorTab = useAppStore((state) => state.setInspectorTab)
  const setInspectorOpen = useAppStore((state) => state.setInspectorOpen)
  const node = project && selectedDocumentId ? project.nodes[selectedDocumentId] : undefined
  const isWrite = view === 'write'
  const activeTab = isWrite ? inspectorTab : 'ai'

  const title = useMemo(() => {
    if (!node) return t('inspector.title')
    if (node.type === 'chapter') return t('inspector.chapter')
    if (node.type === 'note') return t('inspector.note')
    return t('inspector.scene')
  }, [node, t])

  return (
    <aside className="inspector">
      <div className="inspector-head">
        {isWrite ? (
          <div className="inspector-tabs">
            <button className={activeTab === 'scene' ? 'active' : ''} onClick={() => setInspectorTab('scene')}>
              <FileText size={12} />
              {title}
            </button>
            <button className={activeTab === 'ai' ? 'active' : ''} onClick={() => setInspectorTab('ai')}>
              <Sparkles size={12} />
              {t('inspector.assistant')}
            </button>
          </div>
        ) : (
          <div className="inspector-standalone-title">
            <span className="ai-orb small">
              <Sparkles size={12} />
            </span>
            {t('inspector.aiAssistant')}
          </div>
        )}
        <button className="icon-btn sm" onClick={() => setInspectorOpen(false)} title={t('inspector.closePanel')}>
          <X size={14} />
        </button>
      </div>

      {activeTab === 'ai' ? (
        <AiAssistant />
      ) : !node ? (
        <div className="inspector-scroll">
          <div className="inspector-placeholder">
            <div className="empty-icon" style={{ width: 45, height: 45, borderRadius: 13, marginBottom: 10 }}>
              <UserRound size={19} />
            </div>
            <h3>{t('inspector.noDocument')}</h3>
            <p>{t('inspector.noDocumentHint')}</p>
          </div>
        </div>
      ) : node.type === 'scene' ? (
        <SceneInspector node={node} />
      ) : node.type === 'chapter' ? (
        <ChapterInspector node={node} />
      ) : (
        <NoteInspector node={node} />
      )}
    </aside>
  )
}
