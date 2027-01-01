import { useMemo, useState } from 'react'
import { CalendarClock, MapPin, Package, Search, UserRound, UsersRound } from 'lucide-react'
import type { EntityKind } from '@shared/types'
import { initials } from '@shared/project'
import { useAppStore } from '../../store/useAppStore'
import { useT } from '../../i18n'

const CATEGORY_LABEL_KEYS: Record<EntityKind, string> = {
  character: 'codex.category.characters',
  location: 'codex.category.locations',
  item: 'codex.category.items',
  event: 'codex.category.events'
}

const CATEGORY_EMPTY_KEYS: Record<EntityKind, string> = {
  character: 'codex.empty.characters',
  location: 'codex.empty.locations',
  item: 'codex.empty.items',
  event: 'codex.empty.events'
}

export function CodexSidebar() {
  const t = useT()
  const project = useAppStore((state) => state.project)
  const category = useAppStore((state) => state.codexCategory)
  const selectedEntity = useAppStore((state) => state.selectedEntity)
  const setCodexCategory = useAppStore((state) => state.setCodexCategory)
  const selectEntity = useAppStore((state) => state.selectEntity)
  const addCharacter = useAppStore((state) => state.addCharacter)
  const addLocation = useAppStore((state) => state.addLocation)
  const addItem = useAppStore((state) => state.addItem)
  const addEvent = useAppStore((state) => state.addEvent)
  const [query, setQuery] = useState('')

  const list = useMemo(() => {
    if (!project) return []
    if (category === 'character') return project.characters
    if (category === 'location') return project.locations
    if (category === 'event') return project.events
    return project.items
  }, [category, project])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return list
    return list.filter((entity) => {
      const generic = entity as { name: string; role?: string; type?: string; description?: string; tags: string[] }
      return `${generic.name} ${generic.role || ''} ${generic.type || ''} ${generic.description || ''} ${generic.tags.join(' ')}`
        .toLowerCase()
        .includes(normalized)
    })
  }, [category, list, query])

  if (!project) return null

  const categoryLabel = t(CATEGORY_LABEL_KEYS[category])

  const add = (): void => {
    if (category === 'character') addCharacter()
    else if (category === 'location') addLocation()
    else if (category === 'event') addEvent()
    else addItem()
  }

  return (
    <>
      <div className="sidebar-toolbar">
        <div className="search-box">
          <Search size={13} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`${t('codex.searchPrefix')} ${categoryLabel.toLowerCase()}...`}
          />
        </div>
        <button className="icon-btn sm" onClick={add} title={`${t('codex.newElementIn')} ${categoryLabel}`}>
          <span style={{ fontSize: 17, lineHeight: 1 }}>+</span>
        </button>
      </div>
      <div className="sidebar-scroll">
        <div className="segmented codex-tabs">
          <button className={category === 'character' ? 'active' : ''} onClick={() => setCodexCategory('character')}>
            {t('codex.tab.characters')}
          </button>
          <button className={category === 'location' ? 'active' : ''} onClick={() => setCodexCategory('location')}>
            {t('codex.tab.locations')}
          </button>
          <button className={category === 'item' ? 'active' : ''} onClick={() => setCodexCategory('item')}>
            {t('codex.tab.items')}
          </button>
          <button className={category === 'event' ? 'active' : ''} onClick={() => setCodexCategory('event')}>
            {t('codex.tab.events')}
          </button>
        </div>
        <div className="sidebar-section-label">
          {categoryLabel} · {filtered.length}
        </div>
        <div className="entity-list">
          {filtered.map((entity) => {
            const selected = selectedEntity?.kind === category && selectedEntity.id === entity.id
            if (category === 'character') {
              const character = entity as (typeof project.characters)[number]
              return (
                <button
                  className={`entity-row ${selected ? 'selected' : ''}`}
                  key={character.id}
                  onClick={() => selectEntity('character', character.id)}
                >
                  <span
                    className="entity-avatar round"
                    style={{
                      background: character.avatar ? undefined : character.color,
                      color: 'var(--accent-contrast)',
                      backgroundImage: character.avatar ? `url(${character.avatar})` : undefined
                    }}
                  >
                    {!character.avatar && initials(character.name)}
                  </span>
                  <span className="entity-main">
                    <span className="entity-name">{character.name}</span>
                    <span className="entity-sub">{character.role || t('codex.character.noRole')}</span>
                  </span>
                  <span className="entity-dot" style={{ background: character.color }} />
                </button>
              )
            }
            const generic = entity as (typeof project.locations)[number] | (typeof project.items)[number] | (typeof project.events)[number]
            const Icon = category === 'location' ? MapPin : category === 'event' ? CalendarClock : Package
            const sub =
              category === 'event'
                ? (generic as (typeof project.events)[number]).when || t('plots.timeline.noDate')
                : generic.type || t('codex.location.noType')
            return (
              <button
                className={`entity-row ${selected ? 'selected' : ''}`}
                key={generic.id}
                onClick={() => selectEntity(category, generic.id)}
              >
                <span className="entity-avatar" style={{ background: generic.color, color: 'var(--accent-contrast)' }}>
                  <Icon size={14} />
                </span>
                <span className="entity-main">
                  <span className="entity-name">{generic.name}</span>
                  <span className="entity-sub">{sub}</span>
                </span>
                <span className="entity-dot" style={{ background: generic.color }} />
              </button>
            )
          })}
          {!filtered.length && (
            <div className="sidebar-empty">
              <div className="sidebar-empty-icon">
                {category === 'character' ? <UsersRound size={19} /> : category === 'location' ? <MapPin size={19} /> : <Package size={19} />}
              </div>
              <h3>{query ? t('codex.noResults') : t(CATEGORY_EMPTY_KEYS[category])}</h3>
              <p>
                {query
                  ? t('codex.tryAnotherTerm')
                  : t('codex.createSheetsHint')}
              </p>
              {!query && (
                <button className="btn sm mt-12" onClick={add}>
                  <UserRound size={12} />
                  {t('codex.createSheet')}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="sidebar-footer codex-footer">
        <div className="codex-stat">
          <span>{project.characters.length}</span>
          <small>{t('codex.tab.characters')}</small>
        </div>
        <div className="codex-stat">
          <span>{project.locations.length}</span>
          <small>{t('codex.tab.locations')}</small>
        </div>
        <div className="codex-stat">
          <span>{project.items.length}</span>
          <small>{t('codex.tab.items')}</small>
        </div>
        <div className="codex-stat">
          <span>{project.events.length}</span>
          <small>{t('codex.tab.events')}</small>
        </div>
      </div>
    </>
  )
}
