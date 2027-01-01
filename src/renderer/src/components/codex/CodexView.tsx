import { useMemo, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  MapPin,
  Package,
  Plus,
  Sparkles,
  Trash2,
  UserRound,
  UsersRound,
  X
} from 'lucide-react'
import type { Character, CharacterRelationship, Location, WorldEvent, WorldItem } from '@shared/types'
import {
  formatNumber,
  getStatusLabel,
  initials,
  makeId,
  scenesForCharacter,
  scenesForItem,
  scenesForLocation
} from '@shared/project'
import { useAppStore } from '../../store/useAppStore'
import { useT } from '../../i18n'
import { ColorPicker, EmptyPanel, Field, ImageUpload, MultiSelect, TagInput } from '../ui/Form'
import { ConfirmDialog } from '../ui/Modal'

const EVENT_TYPE_KEYS: Record<WorldEvent['type'], string> = {
  batalla: 'codex.eventType.batalla',
  muerte: 'codex.eventType.muerte',
  revelacion: 'codex.eventType.revelacion',
  viaje: 'codex.eventType.viaje',
  politico: 'codex.eventType.politico',
  romance: 'codex.eventType.romance',
  catastrofe: 'codex.eventType.catastrofe',
  ritual: 'codex.eventType.ritual',
  encuentro: 'codex.eventType.encuentro',
  otro: 'codex.eventType.otro'
}

const EVENT_IMPORTANCE_KEYS: Record<WorldEvent['importance'], string> = {
  menor: 'codex.importance.menor',
  notable: 'codex.importance.notable',
  mayor: 'codex.importance.mayor',
  clave: 'codex.importance.clave'
}

function SectionCard({
  title,
  icon,
  children,
  className = ''
}: {
  title: string
  icon?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section className={`form-card ${className}`}>
      <div className="form-card-head">
        {icon}
        <h3>{title}</h3>
      </div>
      {children}
    </section>
  )
}

function Appearances({
  scenes,
  onOpen
}: {
  scenes: Array<{ id: string; title: string; wordCount: number; status: string; chapterTitle: string }>
  onOpen: (id: string) => void
}) {
  const t = useT()
  if (!scenes.length) {
    return <p className="form-empty-text">{t('codex.noAppearances')}</p>
  }
  return (
    <div className="appearance-list">
      {scenes.map((scene) => (
        <button key={scene.id} className="appearance-row" onClick={() => onOpen(scene.id)}>
          <span className={`status-dot ${scene.status}`} />
          <span className="appearance-main">
            <span className="appearance-title">{scene.title}</span>
            <span className="appearance-sub">{scene.chapterTitle}</span>
          </span>
          <span className="appearance-words">{formatNumber(scene.wordCount)}</span>
          <ArrowRight size={13} />
        </button>
      ))}
    </div>
  )
}

export function CodexView() {
  const t = useT()
  const project = useAppStore((state) => state.project)
  const selectedEntity = useAppStore((state) => state.selectedEntity)
  const category = useAppStore((state) => state.codexCategory)
  const updateCharacter = useAppStore((state) => state.updateCharacter)
  const deleteCharacter = useAppStore((state) => state.deleteCharacter)
  const updateLocation = useAppStore((state) => state.updateLocation)
  const deleteLocation = useAppStore((state) => state.deleteLocation)
  const updateItem = useAppStore((state) => state.updateItem)
  const deleteItem = useAppStore((state) => state.deleteItem)
  const addCharacter = useAppStore((state) => state.addCharacter)
  const addLocation = useAppStore((state) => state.addLocation)
  const addItem = useAppStore((state) => state.addItem)
  const updateEvent = useAppStore((state) => state.updateEvent)
  const deleteEvent = useAppStore((state) => state.deleteEvent)
  const addEvent = useAppStore((state) => state.addEvent)
  const selectDocument = useAppStore((state) => state.selectDocument)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const character = useMemo(
    () =>
      selectedEntity?.kind === 'character'
        ? project?.characters.find((entity) => entity.id === selectedEntity.id)
        : undefined,
    [project, selectedEntity]
  )
  const location = useMemo(
    () =>
      selectedEntity?.kind === 'location'
        ? project?.locations.find((entity) => entity.id === selectedEntity.id)
        : undefined,
    [project, selectedEntity]
  )
  const item = useMemo(
    () =>
      selectedEntity?.kind === 'item'
        ? project?.items.find((entity) => entity.id === selectedEntity.id)
        : undefined,
    [project, selectedEntity]
  )
  const event = useMemo(
    () =>
      selectedEntity?.kind === 'event'
        ? project?.events.find((entity) => entity.id === selectedEntity.id)
        : undefined,
    [project, selectedEntity]
  )

  if (!project) return null

  const openScene = (id: string): void => selectDocument(id)

  const getSceneDetails = (scenes: Array<{ id: string; title: string; wordCount: number; status: string; parentId: string }>) =>
    scenes.map((scene) => ({
      id: scene.id,
      title: scene.title,
      wordCount: scene.wordCount,
      status: scene.status,
      chapterTitle: project.nodes[scene.parentId]?.title || t('codex.noChapter')
    }))

  const deleteCurrent = (): void => {
    if (character) deleteCharacter(character.id)
    else if (location) deleteLocation(location.id)
    else if (item) deleteItem(item.id)
    else if (event) deleteEvent(event.id)
  }

  if (!character && !location && !item && !event) {
    const emptyKeys = { character: 'codex.empty.characters', location: 'codex.empty.locations', item: 'codex.empty.items', event: 'codex.empty.events' }
    const createKeys = { character: 'codex.create.character', location: 'codex.create.location', item: 'codex.create.item', event: 'codex.create.event' }
    return (
      <div className="view">
        <EmptyPanel
          icon={category === 'character' ? <UsersRound size={27} /> : category === 'location' ? <MapPin size={27} /> : category === 'event' ? <CalendarClock size={27} /> : <Package size={27} />}
          title={t(emptyKeys[category])}
          description={t('codex.empty.description')}
          action={
            <button
              className="btn btn-primary"
              onClick={() => (category === 'character' ? addCharacter() : category === 'location' ? addLocation() : category === 'event' ? addEvent() : addItem())}
            >
              <Plus size={14} />
              {t(createKeys[category])}
            </button>
          }
        />
      </div>
    )
  }

  if (character) {
    const appearances = getSceneDetails(scenesForCharacter(project, character.id))
    const relatedPlots = project.plots.filter((plot) => plot.characterIds.includes(character.id))
    const relationships = character.relationships
    const updateRelationships = (next: CharacterRelationship[]): void =>
      updateCharacter(character.id, { relationships: next })
    const availableCharacters = project.characters.filter((entity) => entity.id !== character.id)

    return (
      <div className="view">
        <div className="entity-page">
          <header className="entity-page-head">
            <div className="entity-page-identity">
              <ImageUpload
                value={character.avatar}
                onChange={(avatar) => updateCharacter(character.id, { avatar })}
                name={character.name}
                round
                size={84}
              />
              <div className="grow">
                <div className="entity-eyebrow">
                  <UserRound size={12} />
                  {t('codex.character.kind')}
                  <span className="entity-eyebrow-dot" />
                  {character.role || t('codex.character.noRole')}
                </div>
                <input
                  className="entity-title-input"
                  value={character.name}
                  onChange={(event) => updateCharacter(character.id, { name: event.target.value })}
                  aria-label={t('codex.character.nameAria')}
                />
                <div className="entity-header-tags">
                  {character.tags.slice(0, 4).map((tag) => (
                    <span className="chip" key={tag}>
                      {tag}
                    </span>
                  ))}
                  {!character.tags.length && <span className="faint" style={{ fontSize: 11 }}>{t('codex.character.tagsHint')}</span>}
                </div>
              </div>
            </div>
            <div className="row">
              <button className="btn sm" onClick={() => addCharacter()}>
                <Plus size={13} />
                {t('codex.new')}
              </button>
              <button className="icon-btn danger" onClick={() => setConfirmDelete(true)} title={t('codex.character.delete')}>
                <Trash2 size={15} />
              </button>
            </div>
          </header>

          <div className="entity-layout">
            <div className="entity-main-column">
              <SectionCard title={t('codex.identity')} icon={<UserRound size={14} />}>
                <div className="field-row">
                  <Field label={t('codex.name')}>
                    <input className="input" value={character.name} onChange={(event) => updateCharacter(character.id, { name: event.target.value })} />
                  </Field>
                  <Field label={t('codex.character.narrativeRole')}>
                    <input className="input" value={character.role} onChange={(event) => updateCharacter(character.id, { role: event.target.value })} placeholder={t('codex.character.narrativeRolePlaceholder')} />
                  </Field>
                </div>
                <div className="field-row">
                  <Field label={t('codex.character.age')}>
                    <input className="input" value={character.age} onChange={(event) => updateCharacter(character.id, { age: event.target.value })} />
                  </Field>
                  <Field label={t('codex.character.gender')}>
                    <input className="input" value={character.pronouns} onChange={(event) => updateCharacter(character.id, { pronouns: event.target.value })} placeholder={t('codex.character.genderPlaceholder')} />
                  </Field>
                </div>
                <Field label={t('codex.character.occupation')}>
                  <input className="input" value={character.occupation} onChange={(event) => updateCharacter(character.id, { occupation: event.target.value })} />
                </Field>
                <Field label={t('codex.character.appearance')}>
                  <textarea className="textarea" value={character.appearance} onChange={(event) => updateCharacter(character.id, { appearance: event.target.value })} placeholder={t('codex.character.appearancePlaceholder')} />
                </Field>
                <Field label={t('codex.tags')}>
                  <TagInput value={character.tags} onChange={(tags) => updateCharacter(character.id, { tags })} />
                </Field>
                <Field label={t('codex.sheetColor')}>
                  <ColorPicker value={character.color} onChange={(color) => updateCharacter(character.id, { color })} />
                </Field>
              </SectionCard>

              <SectionCard title={t('codex.character.psychology')} icon={<Sparkles size={14} />}>
                <Field label={t('codex.character.personality')}>
                  <textarea className="textarea" value={character.personality} onChange={(event) => updateCharacter(character.id, { personality: event.target.value })} placeholder={t('codex.character.personalityPlaceholder')} />
                </Field>
                <Field label={t('codex.character.motivation')}>
                  <textarea className="textarea" value={character.motivation} onChange={(event) => updateCharacter(character.id, { motivation: event.target.value })} />
                </Field>
                <div className="field-row">
                  <Field label={t('codex.character.externalGoal')}>
                    <textarea className="textarea" value={character.goal} onChange={(event) => updateCharacter(character.id, { goal: event.target.value })} />
                  </Field>
                  <Field label={t('codex.character.internalConflict')}>
                    <textarea className="textarea" value={character.conflict} onChange={(event) => updateCharacter(character.id, { conflict: event.target.value })} />
                  </Field>
                </div>
                <Field label={t('codex.character.voice')}>
                  <textarea className="textarea" value={character.voice} onChange={(event) => updateCharacter(character.id, { voice: event.target.value })} placeholder={t('codex.character.voicePlaceholder')} />
                </Field>
                <Field label={t('codex.character.secret')}>
                  <textarea className="textarea" value={character.secret} onChange={(event) => updateCharacter(character.id, { secret: event.target.value })} />
                </Field>
              </SectionCard>

              <SectionCard title={t('codex.character.storyArc')} icon={<BookOpen size={14} />}>
                <Field label={t('codex.character.backstory')}>
                  <textarea className="textarea" value={character.backstory} onChange={(event) => updateCharacter(character.id, { backstory: event.target.value })} />
                </Field>
                <Field label={t('codex.character.arc')}>
                  <textarea className="textarea" value={character.arc} onChange={(event) => updateCharacter(character.id, { arc: event.target.value })} />
                </Field>
              </SectionCard>
            </div>

            <div className="entity-side-column">
              <SectionCard title={t('codex.character.relationships')} icon={<UsersRound size={14} />}>
                <div className="relationship-list">
                  {relationships.map((relationship) => (
                    <div className="relationship-row" key={relationship.id}>
                      <select
                        className="select sm"
                        value={relationship.characterId}
                        onChange={(event) =>
                          updateRelationships(
                            relationships.map((entry) =>
                              entry.id === relationship.id ? { ...entry, characterId: event.target.value } : entry
                            )
                          )
                        }
                      >
                        <option value="">{t('codex.character.selectCharacter')}</option>
                        {availableCharacters.map((other) => (
                          <option key={other.id} value={other.id}>
                            {other.name}
                          </option>
                        ))}
                      </select>
                      <input
                        className="input sm"
                        value={relationship.label}
                        onChange={(event) =>
                          updateRelationships(
                            relationships.map((entry) =>
                              entry.id === relationship.id ? { ...entry, label: event.target.value } : entry
                            )
                          )
                        }
                        placeholder={t('codex.character.relationshipType')}
                      />
                      <button
                        className="icon-btn sm danger"
                        onClick={() => updateRelationships(relationships.filter((entry) => entry.id !== relationship.id))}
                        title={t('codex.character.deleteRelationship')}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  className="btn sm btn-block mt-8"
                  disabled={!availableCharacters.length}
                  onClick={() =>
                    updateRelationships([
                      ...relationships,
                      { id: makeId('rel'), characterId: '', label: '' }
                    ])
                  }
                >
                  <Plus size={12} />
                  {t('codex.character.addRelationship')}
                </button>
              </SectionCard>

              <SectionCard title={t('codex.appearances')}>
                <Appearances scenes={appearances} onOpen={openScene} />
              </SectionCard>

              <SectionCard title={t('codex.character.linkedPlots')}>
                {relatedPlots.length ? (
                  <div className="linked-plot-list">
                    {relatedPlots.map((plot) => (
                      <div className="linked-plot" key={plot.id}>
                        <span className="plot-swatch" style={{ background: plot.color }} />
                        <span>{plot.title}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="form-empty-text">{t('codex.character.noLinkedPlots')}</p>
                )}
              </SectionCard>

              <div className="entity-meta-foot">
                <span>{t('codex.created')} {new Date(character.createdAt).toLocaleDateString('es-ES')}</span>
                <span>{t('codex.edited')} {new Date(character.updatedAt).toLocaleDateString('es-ES')}</span>
              </div>
            </div>
          </div>
        </div>
        <ConfirmDialog
          open={confirmDelete}
          onClose={() => setConfirmDelete(false)}
          onConfirm={deleteCurrent}
          title={t('codex.character.delete')}
          message={t('codex.character.deleteMessage').replace('{name}', character.name)}
          confirmLabel={t('codex.character.delete')}
          danger
        />
      </div>
    )
  }

  if (location) {
    const appearances = getSceneDetails(scenesForLocation(project, location.id))
    const relatedItems = project.items.filter((entity) => entity.locationId === location.id)
    return (
      <div className="view">
        <div className="entity-page">
          <header className="entity-page-head">
            <div className="entity-page-identity">
              <ImageUpload value={location.image} onChange={(image) => updateLocation(location.id, { image })} name={location.name} size={84} />
              <div className="grow">
                <div className="entity-eyebrow">
                  <MapPin size={12} />
                  {t('codex.location.kind')}
                  <span className="entity-eyebrow-dot" />
                  {location.type || t('codex.location.noType')}
                </div>
                <input className="entity-title-input" value={location.name} onChange={(event) => updateLocation(location.id, { name: event.target.value })} aria-label={t('codex.location.nameAria')} />
                <div className="entity-header-tags">
                  {location.tags.map((tag) => <span className="chip" key={tag}>{tag}</span>)}
                </div>
              </div>
            </div>
            <div className="row">
              <button className="btn sm" onClick={() => addLocation()}><Plus size={13} />{t('codex.newF')}</button>
              <button className="icon-btn danger" onClick={() => setConfirmDelete(true)} title={t('codex.location.delete')}><Trash2 size={15} /></button>
            </div>
          </header>
          <div className="entity-layout">
            <div className="entity-main-column">
              <SectionCard title={t('codex.identity')} icon={<MapPin size={14} />}>
                <div className="field-row">
                  <Field label={t('codex.name')}><input className="input" value={location.name} onChange={(event) => updateLocation(location.id, { name: event.target.value })} /></Field>
                  <Field label={t('codex.location.placeType')}><input className="input" value={location.type} onChange={(event) => updateLocation(location.id, { type: event.target.value })} placeholder={t('codex.location.placeTypePlaceholder')} /></Field>
                </div>
                <Field label={t('codex.description')}><textarea className="textarea" value={location.description} onChange={(event) => updateLocation(location.id, { description: event.target.value })} /></Field>
                <Field label={t('codex.location.atmosphere')}><textarea className="textarea" value={location.atmosphere} onChange={(event) => updateLocation(location.id, { atmosphere: event.target.value })} placeholder={t('codex.location.atmospherePlaceholder')} /></Field>
                <Field label={t('codex.tags')}><TagInput value={location.tags} onChange={(tags) => updateLocation(location.id, { tags })} /></Field>
                <Field label={t('codex.sheetColor')}><ColorPicker value={location.color} onChange={(color) => updateLocation(location.id, { color })} /></Field>
              </SectionCard>
              <SectionCard title={t('codex.location.storyMeaning')} icon={<BookOpen size={14} />}>
                <Field label={t('codex.location.history')}><textarea className="textarea" value={location.history} onChange={(event) => updateLocation(location.id, { history: event.target.value })} /></Field>
                <Field label={t('codex.narrativeSignificance')}><textarea className="textarea" value={location.significance} onChange={(event) => updateLocation(location.id, { significance: event.target.value })} /></Field>
              </SectionCard>
            </div>
            <div className="entity-side-column">
              <SectionCard title={t('codex.appearances')}><Appearances scenes={appearances} onOpen={openScene} /></SectionCard>
              <SectionCard title={t('codex.location.linkedItems')}>
                {relatedItems.length ? (
                  <div className="linked-plot-list">
                    {relatedItems.map((entity) => (
                      <div className="linked-plot" key={entity.id}>
                        <span className="plot-swatch" style={{ background: entity.color }} />
                        <span>{entity.name}</span>
                      </div>
                    ))}
                  </div>
                ) : <p className="form-empty-text">{t('codex.location.noLinkedItems')}</p>}
              </SectionCard>
              <div className="entity-meta-foot">
                <span>{t('codex.edited')} {new Date(location.updatedAt).toLocaleDateString('es-ES')}</span>
              </div>
            </div>
          </div>
        </div>
        <ConfirmDialog
          open={confirmDelete}
          onClose={() => setConfirmDelete(false)}
          onConfirm={deleteCurrent}
          title={t('codex.location.delete')}
          message={t('codex.location.deleteMessage').replace('{name}', location.name)}
          confirmLabel={t('codex.location.delete')}
          danger
        />
      </div>
    )
  }

  if (event) {
    const currentEvent = event as WorldEvent
    const placeOptions = project.locations.map((entity) => ({ id: entity.id, label: entity.name, sub: entity.type, color: entity.color }))
    const participantOptions = project.characters.map((entity) => ({ id: entity.id, label: entity.name, sub: entity.role, color: entity.color }))
    const place = project.locations.find((entity) => entity.id === currentEvent.placeId)
    const participants = project.characters.filter((entity) => currentEvent.participantIds.includes(entity.id))

    return (
      <div className="view">
        <div className="entity-page">
          <header className="entity-page-head">
            <div className="entity-page-identity">
              <div className="brand-mark lg" style={{ background: currentEvent.color }}>
                <CalendarClock size={20} />
              </div>
              <div className="grow">
                <div className="entity-eyebrow">
                  <CalendarClock size={12} />
                  {t('codex.event.kind')}
                  <span className="entity-eyebrow-dot" />
                  {t(EVENT_TYPE_KEYS[currentEvent.type])}
                  <span className="entity-eyebrow-dot" />
                  {t(EVENT_IMPORTANCE_KEYS[currentEvent.importance])}
                </div>
                <input
                  className="entity-title-input"
                  value={currentEvent.name}
                  onChange={(changed) => updateEvent(currentEvent.id, { name: changed.target.value })}
                  aria-label={t('codex.event.nameAria')}
                />
                <div className="entity-header-tags">
                  {currentEvent.tags.map((tag) => <span className="chip" key={tag}>{tag}</span>)}
                </div>
              </div>
            </div>
            <div className="row">
              <button className="btn sm" onClick={() => addEvent()}><Plus size={13} />{t('codex.new')}</button>
              <button className="icon-btn danger" onClick={() => setConfirmDelete(true)} title={t('codex.event.delete')}><Trash2 size={15} /></button>
            </div>
          </header>
          <div className="entity-layout">
            <div className="entity-main-column">
              <SectionCard title={t('codex.event.whatHappens')} icon={<CalendarClock size={14} />}>
                <div className="field-row">
                  <Field label={t('codex.event.nameAria')}>
                    <input className="input" value={currentEvent.name} onChange={(changed) => updateEvent(currentEvent.id, { name: changed.target.value })} />
                  </Field>
                  <Field label={t('codex.event.eventType')}>
                    <select className="input" value={currentEvent.type} onChange={(changed) => updateEvent(currentEvent.id, { type: changed.target.value as WorldEvent['type'] })}>
                      {Object.entries(EVENT_TYPE_KEYS).map(([value, key]) => (
                        <option key={value} value={value}>{t(key)}</option>
                      ))}
                    </select>
                  </Field>
                </div>
                <div className="field-row">
                  <Field label={t('codex.event.importance')}>
                    <select className="input" value={currentEvent.importance} onChange={(changed) => updateEvent(currentEvent.id, { importance: changed.target.value as WorldEvent['importance'] })}>
                      {Object.entries(EVENT_IMPORTANCE_KEYS).map(([value, key]) => (
                        <option key={value} value={value}>{t(key)}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label={t('codex.event.status')}>
                    <select className="input" value={currentEvent.status} onChange={(changed) => updateEvent(currentEvent.id, { status: changed.target.value as WorldEvent['status'] })}>
                      <option value="planeado">{t('codex.event.status.planned')}</option>
                      <option value="escrito">{t('codex.event.status.written')}</option>
                      <option value="descartado">{t('codex.event.status.discarded')}</option>
                    </select>
                  </Field>
                </div>
                <Field label={t('codex.event.summary')}>
                  <textarea className="textarea" value={currentEvent.summary} onChange={(changed) => updateEvent(currentEvent.id, { summary: changed.target.value })} placeholder={t('codex.event.summaryPlaceholder')} />
                </Field>
              </SectionCard>
              <SectionCard title={t('codex.event.whenAndWhere')}>
                <div className="field-row">
                  <Field label={t('codex.event.moment')}>
                    <input className="input" value={currentEvent.when} onChange={(changed) => updateEvent(currentEvent.id, { when: changed.target.value })} placeholder={t('codex.event.momentPlaceholder')} />
                  </Field>
                  <Field label={t('codex.event.duration')}>
                    <input className="input" value={currentEvent.duration} onChange={(changed) => updateEvent(currentEvent.id, { duration: changed.target.value })} placeholder={t('codex.event.durationPlaceholder')} />
                  </Field>
                </div>
                <Field label={t('codex.event.location')}>
                  <MultiSelect
                    options={placeOptions}
                    value={currentEvent.placeId ? [currentEvent.placeId] : []}
                    onChange={(next) => updateEvent(currentEvent.id, { placeId: next[0] || '' })}
                    placeholder={t('codex.event.noLocation')}
                  />
                </Field>
                <Field label={t('codex.event.participants')}>
                  <MultiSelect
                    options={participantOptions}
                    value={currentEvent.participantIds}
                    onChange={(next) => updateEvent(currentEvent.id, { participantIds: next })}
                    placeholder={t('codex.event.noParticipants')}
                  />
                </Field>
                <Field label={t('codex.event.pov')}>
                  <input className="input" value={currentEvent.pov} onChange={(changed) => updateEvent(currentEvent.id, { pov: changed.target.value })} placeholder={t('codex.event.povPlaceholder')} />
                </Field>
              </SectionCard>
              <SectionCard title={t('codex.event.causeAndConsequences')}>
                <Field label={t('codex.event.cause')}>
                  <textarea className="textarea" value={currentEvent.cause} onChange={(changed) => updateEvent(currentEvent.id, { cause: changed.target.value })} placeholder={t('codex.event.causePlaceholder')} />
                </Field>
                <Field label={t('codex.event.consequences')}>
                  <textarea className="textarea" value={currentEvent.consequences} onChange={(changed) => updateEvent(currentEvent.id, { consequences: changed.target.value })} placeholder={t('codex.event.consequencesPlaceholder')} />
                </Field>
                <Field label={t('codex.tags')}><TagInput value={currentEvent.tags} onChange={(tags) => updateEvent(currentEvent.id, { tags })} /></Field>
                <Field label={t('codex.sheetColor')}><ColorPicker value={currentEvent.color} onChange={(color) => updateEvent(currentEvent.id, { color })} /></Field>
              </SectionCard>
            </div>
            <div className="entity-side-column">
              <SectionCard title={t('codex.event.quickSheet')}>
                <div className="entity-meta-list">
                  <div><span>{t('codex.event.when')}</span><strong>{currentEvent.when || '—'}</strong></div>
                  <div><span>{t('codex.event.where')}</span><strong>{place?.name || '—'}</strong></div>
                  <div><span>{t('codex.event.participants')}</span><strong>{participants.length ? participants.map((entity) => entity.name).join(', ') : '—'}</strong></div>
                  <div><span>{t('codex.event.importanceLabel')}</span><strong>{t(EVENT_IMPORTANCE_KEYS[currentEvent.importance])}</strong></div>
                </div>
              </SectionCard>
              <div className="entity-meta-foot">
                <span>{t('codex.edited')} {new Date(currentEvent.updatedAt).toLocaleDateString('es-ES')}</span>
              </div>
            </div>
          </div>
        </div>
        <ConfirmDialog
          open={confirmDelete}
          onClose={() => setConfirmDelete(false)}
          onConfirm={deleteCurrent}
          title={t('codex.event.delete')}
          message={t('codex.event.deleteMessage').replace('{name}', currentEvent.name)}
          confirmLabel={t('codex.event.delete')}
          danger
        />
      </div>
    )
  }

  const currentItem = item as WorldItem
  const appearances = getSceneDetails(scenesForItem(project, currentItem.id))
  const holderOptions = project.characters.map((entity) => ({ id: entity.id, label: entity.name, color: entity.color }))
  const locationOptions = project.locations.map((entity) => ({ id: entity.id, label: entity.name, sub: entity.type, color: entity.color }))

  return (
    <div className="view">
      <div className="entity-page">
        <header className="entity-page-head">
          <div className="entity-page-identity">
            <ImageUpload value={currentItem.image} onChange={(image) => updateItem(currentItem.id, { image })} name={currentItem.name} size={84} />
            <div className="grow">
              <div className="entity-eyebrow">
                <Package size={12} />
                {t('codex.item.kind')}
                <span className="entity-eyebrow-dot" />
                {currentItem.type || t('codex.location.noType')}
              </div>
              <input className="entity-title-input" value={currentItem.name} onChange={(event) => updateItem(currentItem.id, { name: event.target.value })} aria-label={t('codex.item.nameAria')} />
              <div className="entity-header-tags">
                {currentItem.tags.map((tag) => <span className="chip" key={tag}>{tag}</span>)}
              </div>
            </div>
          </div>
          <div className="row">
            <button className="btn sm" onClick={() => addItem()}><Plus size={13} />{t('codex.new')}</button>
            <button className="icon-btn danger" onClick={() => setConfirmDelete(true)} title={t('codex.item.delete')}><Trash2 size={15} /></button>
          </div>
        </header>
        <div className="entity-layout">
          <div className="entity-main-column">
            <SectionCard title={t('codex.identity')} icon={<Package size={14} />}>
              <div className="field-row">
                <Field label={t('codex.name')}><input className="input" value={currentItem.name} onChange={(event) => updateItem(currentItem.id, { name: event.target.value })} /></Field>
                <Field label={t('codex.item.objectType')}><input className="input" value={currentItem.type} onChange={(event) => updateItem(currentItem.id, { type: event.target.value })} placeholder={t('codex.item.objectTypePlaceholder')} /></Field>
              </div>
              <Field label={t('codex.description')}><textarea className="textarea" value={currentItem.description} onChange={(event) => updateItem(currentItem.id, { description: event.target.value })} /></Field>
              <Field label={t('codex.item.origin')}><textarea className="textarea" value={currentItem.origin} onChange={(event) => updateItem(currentItem.id, { origin: event.target.value })} /></Field>
              <Field label={t('codex.narrativeSignificance')}><textarea className="textarea" value={currentItem.significance} onChange={(event) => updateItem(currentItem.id, { significance: event.target.value })} /></Field>
              <Field label={t('codex.tags')}><TagInput value={currentItem.tags} onChange={(tags) => updateItem(currentItem.id, { tags })} /></Field>
              <Field label={t('codex.sheetColor')}><ColorPicker value={currentItem.color} onChange={(color) => updateItem(currentItem.id, { color })} /></Field>
            </SectionCard>
            <SectionCard title={t('codex.item.locationAndOwnership')}>
              <Field label={t('codex.item.heldBy')}>
                <MultiSelect
                  options={holderOptions}
                  value={currentItem.currentHolderId ? [currentItem.currentHolderId] : []}
                  onChange={(next) => updateItem(currentItem.id, { currentHolderId: next[0] || '' })}
                  placeholder={t('codex.item.noOwner')}
                />
              </Field>
              <Field label={t('codex.item.locatedIn')}>
                <MultiSelect
                  options={locationOptions}
                  value={currentItem.locationId ? [currentItem.locationId] : []}
                  onChange={(next) => updateItem(currentItem.id, { locationId: next[0] || '' })}
                  placeholder={t('codex.event.noLocation')}
                />
              </Field>
            </SectionCard>
          </div>
          <div className="entity-side-column">
            <SectionCard title={t('codex.appearances')}><Appearances scenes={appearances} onOpen={openScene} /></SectionCard>
            <div className="entity-meta-foot">
              <span>{t('codex.edited')} {new Date(currentItem.updatedAt).toLocaleDateString('es-ES')}</span>
            </div>
          </div>
        </div>
      </div>
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={deleteCurrent}
        title={t('codex.item.delete')}
        message={t('codex.item.deleteMessage').replace('{name}', currentItem.name)}
        confirmLabel={t('codex.item.delete')}
        danger
      />
    </div>
  )
}
