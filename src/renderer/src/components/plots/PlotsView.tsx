import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type Node,
  type NodeProps,
  type ReactFlowInstance
} from '@xyflow/react'
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  GitBranch,
  Link2,
  Maximize2,
  Network,
  Plus,
  Sparkles,
  Trash2,
  UsersRound,
  Waypoints,
  X
} from 'lucide-react'
import type { DocumentNode, Plot } from '@shared/types'
import {
  formatNumber,
  getManuscriptScenes,
  getStatusLabel,
  initials,
  scenesForPlot,
  stripHtml
} from '@shared/project'
import { useAppStore } from '../../store/useAppStore'
import { useT } from '../../i18n'
import { ColorPicker, Field, MultiSelect, TagInput } from '../ui/Form'
import { ConfirmDialog } from '../ui/Modal'

interface PlotNodeData extends Record<string, unknown> {
  plot: Plot
  characterNames: string[]
  sceneCount: number
  selected: boolean
}

function PlotNodeCard({ data, selected }: NodeProps) {
  const t = useT()
  const plotData = data as unknown as PlotNodeData
  const plot = plotData.plot
  return (
    <div className={`plot-node ${selected ? 'selected' : ''}`} style={{ '--plot-color': plot.color } as React.CSSProperties}>
      <Handle type="target" position={Position.Left} className="plot-handle" />
      <div className="plot-node-head">
        <span className="plot-node-kind" style={{ color: plot.color }}>
          {t(`plots.type.${plot.type}`)}
        </span>
        <span className="plot-node-status">{t(`plots.status.${plot.status}`)}</span>
      </div>
      <div className="plot-node-title">{plot.title}</div>
      <div className="plot-node-summary">{plot.summary || plot.premise || t('plots.noDescription')}</div>
      <div className="plot-node-foot">
        <span>
          <GitBranch size={10} />
          {plotData.sceneCount} {t('plots.scenesCount')}
        </span>
        <span className="plot-node-avatars">
          {plotData.characterNames.slice(0, 3).map((name) => (
            <i key={name} title={name}>{initials(name)}</i>
          ))}
        </span>
      </div>
      <Handle type="source" position={Position.Right} className="plot-handle" />
    </div>
  )
}

const nodeTypes = { plot: PlotNodeCard }

const EDGE_STYLE = {
  causa: 'solid',
  conflicto: 'dashed',
  convergencia: 'solid',
  contrapunto: 'dotted'
} as const

function PlotGraph({ onFit }: { onFit: (instance: ReactFlowInstance) => void }) {
  const t = useT()
  const project = useAppStore((state) => state.project)
  const selectedPlotId = useAppStore((state) => state.selectedPlotId)
  const selectedEdgeId = useAppStore((state) => state.selectedEdgeId)
  const selectPlot = useAppStore((state) => state.selectPlot)
  const selectEdge = useAppStore((state) => state.selectEdge)
  const addPlotEdge = useAppStore((state) => state.addPlotEdge)
  const updatePlot = useAppStore((state) => state.updatePlot)

  const initialNodes: Node[] = useMemo(
    () =>
      (project?.plots || []).map((plot) => ({
        id: plot.id,
        type: 'plot',
        position: plot.position,
        data: {
          plot,
          selected: plot.id === selectedPlotId,
          sceneCount: plot.sceneIds.length,
          characterNames: plot.characterIds
            .map((id) => project?.characters.find((character) => character.id === id)?.name)
            .filter((name): name is string => Boolean(name))
        }
      })),
    [project?.plots, project?.characters, selectedPlotId]
  )

  const initialEdges: Edge[] = useMemo(
    () =>
      (project?.plotEdges || []).map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        label: edge.label,
        type: 'smoothstep',
        animated: edge.type === 'convergencia',
        selected: edge.id === selectedEdgeId,
        style: {
          stroke: edge.id === selectedEdgeId ? 'var(--accent)' : 'color-mix(in srgb, var(--text) 28%, transparent)',
          strokeWidth: edge.id === selectedEdgeId ? 2 : 1.4,
          strokeDasharray: EDGE_STYLE[edge.type] === 'dashed' ? '5 4' : EDGE_STYLE[edge.type] === 'dotted' ? '2 4' : undefined
        },
        labelStyle: { fill: 'var(--muted)', fontSize: 9, fontFamily: 'Manrope Variable' },
        labelBgStyle: { fill: 'var(--bg-1)', fillOpacity: 0.9 },
        labelBgPadding: [4, 3] as [number, number],
        labelBgBorderRadius: 4,
        markerEnd: { type: MarkerType.ArrowClosed, color: 'color-mix(in srgb, var(--text) 40%, transparent)', width: 16, height: 16 }
      })),
    [project?.plotEdges, selectedEdgeId]
  )

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)

  useEffect(() => {
    setNodes(initialNodes)
  }, [initialNodes, setNodes])

  useEffect(() => {
    setEdges(initialEdges)
  }, [initialEdges, setEdges])

  const handleConnect = useCallback(
    (connection: Connection) => {
      if (connection.source && connection.target) addPlotEdge(connection.source, connection.target)
    },
    [addPlotEdge]
  )

  if (!project) return null

  return (
    <div className="plot-graph" data-testid="plot-graph">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={handleConnect}
        onNodeClick={(_, node) => selectPlot(node.id)}
        onEdgeClick={(_, edge) => selectEdge(edge.id)}
        onPaneClick={() => selectEdge('')}
        onNodeDragStop={(_, node) => updatePlot(node.id, { position: node.position })}
        onInit={onFit}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.35}
        maxZoom={1.6}
        proOptions={{ hideAttribution: true }}
        connectionLineStyle={{ stroke: 'var(--accent)', strokeWidth: 1.5 }}
        defaultEdgeOptions={{ type: 'smoothstep' }}
        className="react-flow-dark"
      >
        <Background variant={BackgroundVariant.Dots} gap={28} size={1.1} color="color-mix(in srgb, var(--text) 13%, transparent)" />
        <Controls showInteractive={false} />
        <MiniMap
          pannable
          zoomable
          nodeColor={(node) => {
            const data = node.data as unknown as PlotNodeData
            return data.plot?.color || 'var(--accent)'
          }}
          maskColor="color-mix(in srgb, var(--bg-0) 72%, transparent)"
          style={{ background: 'var(--bg-1)' }}
        />
      </ReactFlow>
      <div className="plot-graph-hint">
        <Link2 size={11} />
        {t('plots.graphHint')}
      </div>
    </div>
  )
}

function PlotTimeline() {
  const t = useT()
  const project = useAppStore((state) => state.project)
  const selectDocument = useAppStore((state) => state.selectDocument)
  const selectPlot = useAppStore((state) => state.selectPlot)
  if (!project) return null
  const scenes = getManuscriptScenes(project)
  const dated = scenes
    .filter((scene) => scene.storyDate)
    .sort((a, b) => `${a.storyDate}T${a.storyTime || '00:00'}`.localeCompare(`${b.storyDate}T${b.storyTime || '00:00'}`))
  const undated = scenes.filter((scene) => !scene.storyDate)
  const groups = new Map<string, DocumentNode[]>()
  for (const scene of dated) {
    if (!groups.has(scene.storyDate)) groups.set(scene.storyDate, [])
    groups.get(scene.storyDate)?.push(scene)
  }

  const renderScene = (scene: DocumentNode) => {
    const plots = scene.plotIds
      .map((id) => project.plots.find((plot) => plot.id === id))
      .filter((plot): plot is Plot => Boolean(plot))
    return (
      <button className="timeline-scene" key={scene.id} onClick={() => selectDocument(scene.id)}>
        <div className="timeline-scene-head">
          <span className={`status-dot ${scene.status}`} />
          <span className="timeline-scene-title">{scene.title}</span>
          <span className="timeline-scene-time">{scene.storyTime || '—'}</span>
        </div>
        <div className="timeline-scene-summary">
          {scene.summary || stripHtml(scene.content).slice(0, 120) || t('plots.noSummary')}
        </div>
        {plots.length > 0 && (
          <div className="timeline-plots">
            {plots.map((plot) => (
              <span
                className="timeline-plot-chip"
                key={plot.id}
                style={{ borderColor: `color-mix(in srgb, ${plot.color} 45%, transparent)`, color: plot.color }}
                onClick={(event) => {
                  event.stopPropagation()
                  selectPlot(plot.id)
                }}
              >
                {plot.title}
              </span>
            ))}
          </div>
        )}
      </button>
    )
  }

  return (
    <div className="timeline-view">
      <div className="timeline-axis-head">
        <CalendarDays size={13} />
        {t('plots.timeline.title')}
        <span className="faint">{t('plots.timeline.subtitle')}</span>
      </div>
      {groups.size === 0 && <div className="timeline-empty">{t('plots.timeline.empty')}</div>}
      {[...groups.entries()].map(([date, group]) => (
        <div className="timeline-group" key={date}>
          <div className="timeline-date">
            <span>{new Date(`${date}T12:00:00`).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}</span>
            <small>{new Date(`${date}T12:00:00`).getFullYear()}</small>
          </div>
          <div className="timeline-group-line">
            <span className="timeline-dot" />
          </div>
          <div className="timeline-scenes">{group.map(renderScene)}</div>
        </div>
      ))}
      {undated.length > 0 && (
        <div className="timeline-group undated">
          <div className="timeline-date">
            <span>?</span>
            <small>{t('plots.timeline.noDate')}</small>
          </div>
          <div className="timeline-group-line">
            <span className="timeline-dot" />
          </div>
          <div className="timeline-scenes">{undated.map(renderScene)}</div>
        </div>
      )}
    </div>
  )
}

function PlotInspectorPanel({ onDelete }: { onDelete: () => void }) {
  const t = useT()
  const project = useAppStore((state) => state.project)
  const selectedPlotId = useAppStore((state) => state.selectedPlotId)
  const selectedEdgeId = useAppStore((state) => state.selectedEdgeId)
  const updatePlot = useAppStore((state) => state.updatePlot)
  const updatePlotEdge = useAppStore((state) => state.updatePlotEdge)
  const deletePlotEdge = useAppStore((state) => state.deletePlotEdge)
  const selectEdge = useAppStore((state) => state.selectEdge)
  if (!project) return null
  const plot = project.plots.find((item) => item.id === selectedPlotId)
  const edge = project.plotEdges.find((item) => item.id === selectedEdgeId)

  if (edge) {
    const source = project.plots.find((item) => item.id === edge.source)
    const target = project.plots.find((item) => item.id === edge.target)
    return (
      <aside className="plots-panel">
        <div className="plots-panel-head">
          <div>
            <div className="card-eyebrow">{t('plots.connection')}</div>
            <h2>{t('plots.relationship')}</h2>
          </div>
          <button className="icon-btn sm" onClick={() => selectEdge('')}><X size={14} /></button>
        </div>
        <div className="plots-panel-scroll">
          <div className="edge-endpoints">
            <span style={{ color: source?.color }}>{source?.title}</span>
            <ArrowRight size={14} />
            <span style={{ color: target?.color }}>{target?.title}</span>
          </div>
          <Field label={t('plots.label')}>
            <input className="input" value={edge.label} onChange={(event) => updatePlotEdge(edge.id, { label: event.target.value })} />
          </Field>
          <Field label={t('plots.relationshipType')}>
            <select className="select" value={edge.type} onChange={(event) => updatePlotEdge(edge.id, { type: event.target.value as typeof edge.type })}>
              <option value="causa">{t('plots.relationship.causa')}</option>
              <option value="conflicto">{t('plots.relationship.conflicto')}</option>
              <option value="convergencia">{t('plots.relationship.convergencia')}</option>
              <option value="contrapunto">{t('plots.relationship.contrapunto')}</option>
            </select>
          </Field>
          <button className="btn btn-danger btn-block mt-16" onClick={() => deletePlotEdge(edge.id)}>
            <Trash2 size={13} />
            {t('plots.deleteConnection')}
          </button>
        </div>
      </aside>
    )
  }

  if (!plot) {
    return (
      <aside className="plots-panel">
        <div className="plots-empty-panel">
          <Network size={26} />
          <h3>{t('plots.selectPlot')}</h3>
          <p>{t('plots.selectPlotHint')}</p>
        </div>
      </aside>
    )
  }

  const characterOptions = project.characters.map((character) => ({ id: character.id, label: character.name, sub: character.role, color: character.color }))
  const scenes = getManuscriptScenes(project)
  const sceneOptions = scenes.map((scene) => ({ id: scene.id, label: scene.title, sub: project.nodes[scene.parentId]?.title }))
  const linkedScenes = scenesForPlot(project, plot.id)

  return (
    <aside className="plots-panel">
      <div className="plots-panel-head">
        <div className="grow">
          <div className="card-eyebrow">{t('plots.plot')}</div>
          <input className="plot-title-input" value={plot.title} onChange={(event) => updatePlot(plot.id, { title: event.target.value })} />
        </div>
        <button className="icon-btn sm danger" onClick={onDelete} title={t('plots.delete.title')}><Trash2 size={14} /></button>
      </div>
      <div className="plots-panel-scroll">
        <div className="field-row">
          <Field label={t('plots.type')}>
            <select className="select sm" value={plot.type} onChange={(event) => updatePlot(plot.id, { type: event.target.value as Plot['type'] })}>
              <option value="principal">{t('plots.type.principal')}</option>
              <option value="secundaria">{t('plots.type.secundaria')}</option>
              <option value="romance">{t('plots.type.romance')}</option>
              <option value="misterio">{t('plots.type.misterio')}</option>
              <option value="conflicto">{t('plots.type.conflicto')}</option>
              <option value="tema">{t('plots.type.tema')}</option>
            </select>
          </Field>
          <Field label={t('plots.status')}>
            <select className="select sm" value={plot.status} onChange={(event) => updatePlot(plot.id, { status: event.target.value as Plot['status'] })}>
              <option value="latente">{t('plots.status.latente')}</option>
              <option value="activa">{t('plots.status.activa')}</option>
              <option value="resuelta">{t('plots.status.resuelta')}</option>
              <option value="abandonada">{t('plots.status.abandonada')}</option>
            </select>
          </Field>
        </div>
        <Field label={t('plots.summary')}>
          <textarea className="textarea sm" value={plot.summary} onChange={(event) => updatePlot(plot.id, { summary: event.target.value })} rows={3} />
        </Field>
        <Field label={t('plots.premise')}>
          <textarea className="textarea sm" value={plot.premise} onChange={(event) => updatePlot(plot.id, { premise: event.target.value })} rows={2} />
        </Field>
        <Field label={t('plots.centralConflict')}>
          <textarea className="textarea sm" value={plot.conflict} onChange={(event) => updatePlot(plot.id, { conflict: event.target.value })} rows={2} />
        </Field>
        <Field label={t('plots.stakes')}>
          <textarea className="textarea sm" value={plot.stakes} onChange={(event) => updatePlot(plot.id, { stakes: event.target.value })} rows={2} />
        </Field>
        <Field label={t('plots.theme')}>
          <input className="input sm" value={plot.theme} onChange={(event) => updatePlot(plot.id, { theme: event.target.value })} />
        </Field>
        <Field label={t('plots.resolution')}>
          <textarea className="textarea sm" value={plot.resolution} onChange={(event) => updatePlot(plot.id, { resolution: event.target.value })} rows={2} />
        </Field>
        <div className="inspector-subhead"><Clock3 size={12} />{t('plots.temporality')}</div>
        <div className="field-row">
          <Field label={t('plots.start')}>
            <input className="input sm" value={plot.temporalStart} onChange={(event) => updatePlot(plot.id, { temporalStart: event.target.value })} placeholder="Día 1 / 2026-09-14" />
          </Field>
          <Field label={t('plots.end')}>
            <input className="input sm" value={plot.temporalEnd} onChange={(event) => updatePlot(plot.id, { temporalEnd: event.target.value })} placeholder="Día 7 / 2026-09-21" />
          </Field>
        </div>
        <Field label={t('plots.characters')} className="mt-12">
          <MultiSelect options={characterOptions} value={plot.characterIds} onChange={(characterIds) => updatePlot(plot.id, { characterIds })} placeholder={t('plots.linkCharacters')} compact />
        </Field>
        <Field label={t('plots.scenes')}>
          <MultiSelect options={sceneOptions} value={plot.sceneIds} onChange={(sceneIds) => updatePlot(plot.id, { sceneIds })} placeholder={t('plots.linkScenes')} compact />
        </Field>
        <Field label={t('plots.color')}>
          <ColorPicker value={plot.color} onChange={(color) => updatePlot(plot.id, { color })} />
        </Field>
        <Field label={t('plots.tags')}>
          <TagInput value={plot.tags} onChange={(tags) => updatePlot(plot.id, { tags })} />
        </Field>
        <div className="inspector-subhead"><Waypoints size={12} />{t('plots.linkedScenes')} · {linkedScenes.length}</div>
        <div className="plot-linked-scenes">
          {linkedScenes.map((scene) => (
            <div className="plot-linked-scene" key={scene.id}>
              <span className={`status-dot ${scene.status}`} />
              <span className="grow truncate">{scene.title}</span>
              <span className="faint">{formatNumber(scene.wordCount)}</span>
            </div>
          ))}
          {!linkedScenes.length && <p className="form-empty-text">{t('plots.noLinkedScenes')}</p>}
        </div>
      </div>
    </aside>
  )
}

export function PlotsView() {
  const t = useT()
  const project = useAppStore((state) => state.project)
  const addPlot = useAppStore((state) => state.addPlot)
  const deletePlot = useAppStore((state) => state.deletePlot)
  const selectedPlotId = useAppStore((state) => state.selectedPlotId)
  const [mode, setMode] = useState<'graph' | 'timeline'>('graph')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [flow, setFlow] = useState<ReactFlowInstance | null>(null)

  if (!project) return null

  return (
    <div className="plots-view">
      <header className="plots-toolbar">
        <div>
          <div className="card-eyebrow">{t('plots.eyebrow')}</div>
          <h1>{t('plots.title')}</h1>
        </div>
        <div className="plots-toolbar-center">
          <div className="segmented">
            <button className={mode === 'graph' ? 'active' : ''} onClick={() => setMode('graph')}>
              <Network size={11} style={{ verticalAlign: -1, marginRight: 4 }} />
              {t('plots.mode.graph')}
            </button>
            <button className={mode === 'timeline' ? 'active' : ''} onClick={() => setMode('timeline')}>
              <CalendarDays size={11} style={{ verticalAlign: -1, marginRight: 4 }} />
              {t('plots.mode.timeline')}
            </button>
          </div>
        </div>
        <div className="row">
          {mode === 'graph' && (
            <button className="icon-btn sm" onClick={() => flow?.fitView({ padding: 0.3 })} title={t('plots.fitView')}>
              <Maximize2 size={14} />
            </button>
          )}
          <button className="btn btn-primary btn-sm" onClick={() => { setMode('graph'); addPlot() }}>
            <Plus size={13} />
            {t('plots.newPlot')}
          </button>
        </div>
      </header>
      <div className="plots-body">
        <div className="plots-canvas">
          {project.plots.length === 0 ? (
            <div className="empty-state plots-empty">
              <div className="empty-icon"><Network size={27} /></div>
              <h2>{t('plots.empty.title')}</h2>
              <p>{t('plots.empty.description')}</p>
              <button className="btn btn-primary" onClick={() => addPlot()}>
                <Plus size={14} />
                {t('plots.empty.action')}
              </button>
            </div>
          ) : mode === 'graph' ? (
            <PlotGraph onFit={setFlow} />
          ) : (
            <PlotTimeline />
          )}
        </div>
        <PlotInspectorPanel onDelete={() => setConfirmDelete(true)} />
      </div>
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          if (selectedPlotId) deletePlot(selectedPlotId)
        }}
        title={t('plots.delete.title')}
        message={t('plots.delete.message')}
        confirmLabel={t('plots.delete.confirm')}
        danger
      />
    </div>
  )
}
