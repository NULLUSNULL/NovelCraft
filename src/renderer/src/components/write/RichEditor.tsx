import { useEffect, useRef, useState, type ReactNode } from 'react'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import CharacterCount from '@tiptap/extension-character-count'
import TextAlign from '@tiptap/extension-text-align'
import Highlight from '@tiptap/extension-highlight'
import Link from '@tiptap/extension-link'
import Underline from '@tiptap/extension-underline'
import Typography from '@tiptap/extension-typography'
import { Color, FontFamily, TextStyle } from '@tiptap/extension-text-style'
import type { Editor } from '@tiptap/react'
import type { DocumentNode } from '@shared/types'
import { AI_ACTION_PROMPTS, buildProjectContext, countWords, type AiActionMeta } from '@shared/project'
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  BookOpen,
  Bold,
  ChevronDown,
  Code2,
  Copy,
  Highlighter,
  ListChecks,
  Italic,
  Link2,
  List,
  ListOrdered,
  MessageSquare,
  Minus,
  PenLine,
  Quote,
  Redo2,
  RemoveFormatting,
  Sparkles,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo2
} from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { useT } from '../../i18n'
import { ContextMenu, type ContextMenuItem } from '../ui/ContextMenu'
import { Modal } from '../ui/Modal'

interface RichEditorProps {
  node: DocumentNode
  content: string
  editable?: boolean
  onChange: (content: string) => void
  onAiRequest: (action: string) => void
  onEditorReady?: (editor: Editor | null) => void
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function textToHtml(text: string): string {
  return text
    .trim()
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, '<br>')}</p>`)
    .join('')
}

export function RichEditor({ node, content, editable = true, onChange, onAiRequest, onEditorReady }: RichEditorProps) {
  const t = useT()
  const spellcheck = useAppStore((state) => state.settings.editor.spellcheck)
  const fontSize = useAppStore((state) => state.settings.editor.fontSize)
  const aiEnabled = useAppStore((state) => state.settings.ai.enabled)
  const linkOpenInitially = false
  const [linkOpen, setLinkOpen] = useState(linkOpenInitially)
  const [linkUrl, setLinkUrl] = useState('')
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null)
  const updateTimer = useRef<number | null>(null)

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        link: false,
        underline: false,
        heading: { levels: [1, 2, 3] }
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        HTMLAttributes: { rel: 'noopener noreferrer' }
      }),
      Highlight.configure({ multicolor: true }),
      TextStyle,
      Color,
      FontFamily,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Typography,
      Placeholder.configure({
        placeholder: node.type === 'note' ? t('editor.rich.notePlaceholder') : t('editor.rich.placeholder'),
        emptyEditorClass: 'is-editor-empty'
      }),
      CharacterCount
    ],
    content,
    editable,
    editorProps: {
      attributes: {
        class: 'novel-prose',
        spellcheck: spellcheck ? 'true' : 'false'
      }
    },
    onUpdate: ({ editor: currentEditor }) => {
      const html = currentEditor.getHTML()
      if (updateTimer.current) window.clearTimeout(updateTimer.current)
      updateTimer.current = window.setTimeout(() => {
        onChange(html)
      }, 180)
    }
  })

  useEffect(() => {
    return () => {
      if (updateTimer.current) window.clearTimeout(updateTimer.current)
    }
  }, [])

  useEffect(() => {
    onEditorReady?.(editor ?? null)
    return () => onEditorReady?.(null)
  }, [editor, onEditorReady])

  useEffect(() => {
    if (!editor) return
    if (content !== editor.getHTML() && !editor.isFocused) {
      editor.commands.setContent(content, { emitUpdate: false })
    }
  }, [content, editor])

  useEffect(() => {
    if (!editor) return
    editor.setEditable(editable)
    editor.setOptions({
      editorProps: {
        attributes: {
          class: 'novel-prose',
          spellcheck: spellcheck ? 'true' : 'false'
        }
      }
    })
  }, [editable, editor, spellcheck])

  const toolbar = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current?.isActive('bold') ?? false,
      italic: current?.isActive('italic') ?? false,
      underline: current?.isActive('underline') ?? false,
      strike: current?.isActive('strike') ?? false,
      code: current?.isActive('code') ?? false,
      highlight: current?.isActive('highlight') ?? false,
      bulletList: current?.isActive('bulletList') ?? false,
      orderedList: current?.isActive('orderedList') ?? false,
      blockquote: current?.isActive('blockquote') ?? false,
      link: current?.isActive('link') ?? false,
      h1: current?.isActive('heading', { level: 1 }) ?? false,
      h2: current?.isActive('heading', { level: 2 }) ?? false,
      h3: current?.isActive('heading', { level: 3 }) ?? false,
      alignLeft: current?.isActive({ textAlign: 'left' }) ?? false,
      alignCenter: current?.isActive({ textAlign: 'center' }) ?? false,
      alignRight: current?.isActive({ textAlign: 'right' }) ?? false,
      alignJustify: current?.isActive({ textAlign: 'justify' }) ?? false,
      canUndo: current?.can().undo() ?? false,
      canRedo: current?.can().redo() ?? false
    })
  })

  const openLinkDialog = (): void => {
    if (!editor) return
    setLinkUrl(editor.getAttributes('link').href || '')
    setLinkOpen(true)
  }

  const applyLink = (): void => {
    if (!editor) return
    const url = linkUrl.trim()
    if (url) {
      editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
    } else {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
    }
    setLinkOpen(false)
  }

  const clearFormatting = (): void => {
    if (!editor) return
    editor.chain().focus().unsetAllMarks().clearNodes().run()
  }

  const blockValue = toolbar?.h1 ? 'h1' : toolbar?.h2 ? 'h2' : toolbar?.h3 ? 'h3' : 'p'

  const copySelection = async (): Promise<void> => {
    if (!editor) return
    const { from, to } = editor.state.selection
    const text = editor.state.doc.textBetween(from, to, '\n')
    if (text) await navigator.clipboard.writeText(text)
  }

  const cutSelection = async (): Promise<void> => {
    if (!editor) return
    await copySelection()
    editor.chain().focus().deleteSelection().run()
  }

  const paste = async (): Promise<void> => {
    if (!editor) return
    const text = await navigator.clipboard.readText()
    if (text) editor.chain().focus().insertContent(textToHtml(text)).run()
  }

  const contextItems = (): ContextMenuItem[] => {
    const selection = editor?.state.selection
    const hasSelection = Boolean(selection && selection.from !== selection.to)
    const aiEnabled = useAppStore.getState().settings.ai.enabled && useAppStore.getState().settings.ai.selectionActions
    const items: ContextMenuItem[] = [
      { id: 'copy', label: t('editor.rich.copy'), icon: <Copy size={13} />, shortcut: 'Ctrl C', action: () => void copySelection() },
      { id: 'cut', label: t('editor.rich.cut'), icon: <Minus size={13} />, shortcut: 'Ctrl X', action: () => void cutSelection(), disabled: !hasSelection },
      { id: 'paste', label: t('editor.rich.paste'), icon: <Copy size={13} />, shortcut: 'Ctrl V', action: () => void paste() },
      { id: 'sep', divider: true }
    ]
    if (editor && !editable) return items
    if (editor) {
      const formatItems: ContextMenuItem[] = [
        {
          id: 'bold',
          label: t('editor.rich.boldShort'),
          icon: <Bold size={13} />,
          shortcut: 'Ctrl B',
          action: () => editor.chain().focus().toggleBold().run()
        },
        {
          id: 'italic',
          label: t('editor.rich.italicShort'),
          icon: <Italic size={13} />,
          shortcut: 'Ctrl I',
          action: () => editor.chain().focus().toggleItalic().run()
        },
        {
          id: 'underline',
          label: t('editor.rich.underlineShort'),
          icon: <UnderlineIcon size={13} />,
          shortcut: 'Ctrl U',
          action: () => editor.chain().focus().toggleUnderline().run()
        },
        {
          id: 'highlight',
          label: t('editor.rich.highlight'),
          icon: <Highlighter size={13} />,
          action: () => editor.chain().focus().toggleHighlight({ color: '#d7a56855' }).run()
        }
      ]
      items.push(...formatItems, { id: 'fmt-sep', divider: true })
    }
    if (aiEnabled) {
      const groupOrder: AiActionMeta['group'][] = ['Reescribir', 'Desarrollar', 'Revisar e idear']
      const groupIcons: Record<AiActionMeta['group'], ReactNode> = {
        Reescribir: <PenLine size={13} />,
        Desarrollar: <BookOpen size={13} />,
        'Revisar e idear': <ListChecks size={13} />
      }
      items.push({ id: 'ai-head', heading: true, label: t('editor.rich.aiAssistance') })
      for (const group of groupOrder) {
        const children = Object.entries(AI_ACTION_PROMPTS)
          .filter(([, meta]) => meta.group === group)
          .map(([key, meta]) => ({
            id: `ai-${key}`,
            label: meta.label,
            icon: <Sparkles size={13} />,
            disabled: !hasSelection && !['continue', 'brainstorm'].includes(key),
            action: () => onAiRequest(key)
          }))
        if (children.length) {
          items.push({ id: `ai-group-${group}`, label: group, icon: groupIcons[group], children })
        }
      }
      items.push(
        { id: 'ai-sep', divider: true },
        {
          id: 'ai-custom',
          label: t('editor.rich.customInstruction'),
          icon: <MessageSquare size={13} />,
          action: () => onAiRequest('custom')
        }
      )
    }
    return items
  }

  if (!editor) return null

  return (
    <div className="rich-editor" data-testid="rich-editor">
      <div className="editor-toolbar" role="toolbar" aria-label={t('editor.rich.toolbarAria')}>
        <div className="toolbar-group">
          <button className="toolbar-btn" onClick={() => editor.chain().focus().undo().run()} disabled={!toolbar?.canUndo} title={t('editor.rich.undo')}>
            <Undo2 size={14} />
          </button>
          <button className="toolbar-btn" onClick={() => editor.chain().focus().redo().run()} disabled={!toolbar?.canRedo} title={t('editor.rich.redo')}>
            <Redo2 size={14} />
          </button>
        </div>
        <div className="toolbar-divider" />
        <div className="toolbar-group block-select-group">
          <select
            className="toolbar-select"
            value={blockValue}
            onChange={(event) => {
              const value = event.target.value
              if (value === 'p') editor.chain().focus().setParagraph().run()
              else editor.chain().focus().toggleHeading({ level: Number(value.slice(1)) as 1 | 2 | 3 }).run()
            }}
            title={t('editor.rich.paragraphStyle')}
          >
            <option value="p">{t('editor.rich.paragraph')}</option>
            <option value="h1">{t('editor.rich.heading1')}</option>
            <option value="h2">{t('editor.rich.heading2')}</option>
            <option value="h3">{t('editor.rich.heading3')}</option>
          </select>
          <ChevronDown size={11} className="toolbar-select-arrow" />
        </div>
        <div className="toolbar-divider" />
        <div className="toolbar-group">
          <button className={`toolbar-btn ${toolbar?.bold ? 'active' : ''}`} onClick={() => editor.chain().focus().toggleBold().run()} title={t('editor.rich.bold')}>
            <Bold size={14} />
          </button>
          <button className={`toolbar-btn ${toolbar?.italic ? 'active' : ''}`} onClick={() => editor.chain().focus().toggleItalic().run()} title={t('editor.rich.italic')}>
            <Italic size={14} />
          </button>
          <button className={`toolbar-btn ${toolbar?.underline ? 'active' : ''}`} onClick={() => editor.chain().focus().toggleUnderline().run()} title={t('editor.rich.underline')}>
            <UnderlineIcon size={14} />
          </button>
          <button className={`toolbar-btn ${toolbar?.strike ? 'active' : ''}`} onClick={() => editor.chain().focus().toggleStrike().run()} title={t('editor.rich.strike')}>
            <Strikethrough size={14} />
          </button>
          <button className={`toolbar-btn ${toolbar?.code ? 'active' : ''}`} onClick={() => editor.chain().focus().toggleCode().run()} title={t('editor.rich.code')}>
            <Code2 size={14} />
          </button>
          <button className={`toolbar-btn ${toolbar?.highlight ? 'active' : ''}`} onClick={() => editor.chain().focus().toggleHighlight({ color: '#d7a56855' }).run()} title={t('editor.rich.highlight')}>
            <Highlighter size={14} />
          </button>
          <label className="toolbar-color" title={t('editor.rich.textColor')}>
            <span>A</span>
            <input type="color" defaultValue="#d7a568" onChange={(event) => editor.chain().focus().setColor(event.target.value).run()} />
          </label>
        </div>
        <div className="toolbar-divider" />
        <div className="toolbar-group">
          <button className={`toolbar-btn ${toolbar?.bulletList ? 'active' : ''}`} onClick={() => editor.chain().focus().toggleBulletList().run()} title={t('editor.rich.bulletList')}>
            <List size={14} />
          </button>
          <button className={`toolbar-btn ${toolbar?.orderedList ? 'active' : ''}`} onClick={() => editor.chain().focus().toggleOrderedList().run()} title={t('editor.rich.orderedList')}>
            <ListOrdered size={14} />
          </button>
          <button className={`toolbar-btn ${toolbar?.blockquote ? 'active' : ''}`} onClick={() => editor.chain().focus().toggleBlockquote().run()} title={t('editor.rich.quote')}>
            <Quote size={14} />
          </button>
          <button className="toolbar-btn" onClick={() => editor.chain().focus().setHorizontalRule().run()} title={t('editor.rich.separator')}>
            <Minus size={14} />
          </button>
        </div>
        <div className="toolbar-divider" />
        <div className="toolbar-group">
          <button className={`toolbar-btn ${toolbar?.alignLeft ? 'active' : ''}`} onClick={() => editor.chain().focus().setTextAlign('left').run()} title={t('editor.rich.alignLeft')}>
            <AlignLeft size={14} />
          </button>
          <button className={`toolbar-btn ${toolbar?.alignCenter ? 'active' : ''}`} onClick={() => editor.chain().focus().setTextAlign('center').run()} title={t('editor.rich.alignCenter')}>
            <AlignCenter size={14} />
          </button>
          <button className={`toolbar-btn ${toolbar?.alignRight ? 'active' : ''}`} onClick={() => editor.chain().focus().setTextAlign('right').run()} title={t('editor.rich.alignRight')}>
            <AlignRight size={14} />
          </button>
          <button className={`toolbar-btn ${toolbar?.alignJustify ? 'active' : ''}`} onClick={() => editor.chain().focus().setTextAlign('justify').run()} title={t('editor.rich.alignJustify')}>
            <AlignJustify size={14} />
          </button>
        </div>
        <div className="toolbar-divider" />
        <div className="toolbar-group">
          <button className={`toolbar-btn ${toolbar?.link ? 'active' : ''}`} onClick={openLinkDialog} title={t('editor.rich.link')}>
            <Link2 size={14} />
          </button>
          <button className="toolbar-btn" onClick={clearFormatting} title={t('editor.rich.clearFormat')}>
            <RemoveFormatting size={14} />
          </button>
        </div>
        <div className="toolbar-spacer" />
      </div>

      <div
        className="editor-paper"
        style={{ fontSize: `${fontSize}px` }}
        onContextMenu={(event) => {
          if (!editor) return
          event.preventDefault()
          setContextMenu({ x: event.clientX, y: event.clientY })
        }}
      >
        <EditorContent editor={editor} />
      </div>

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={contextItems()}
          onClose={() => setContextMenu(null)}
        />
      )}

      <Modal
        open={linkOpen}
        onClose={() => setLinkOpen(false)}
        title={t('editor.rich.insertLink')}
        size="sm"
        footer={
          <>
            <button className="btn" onClick={() => setLinkOpen(false)}>{t('common.cancel')}</button>
            <button className="btn btn-primary" onClick={applyLink}>{t('editor.rich.applyLink')}</button>
          </>
        }
      >
        <div className="field">
          <label className="field-label">{t('editor.rich.webAddress')}</label>
          <input
            className="input"
            value={linkUrl}
            onChange={(event) => setLinkUrl(event.target.value)}
            placeholder="https://..."
            autoFocus
            onKeyDown={(event) => {
              if (event.key === 'Enter') applyLink()
            }}
          />
          <span className="field-hint">{t('editor.rich.linkHint')}</span>
        </div>
      </Modal>
    </div>
  )
}

export function AiActionDialog({
  node,
  action,
  range,
  text,
  editor,
  onClose
}: {
  node: DocumentNode
  action: string
  range: { from: number; to: number }
  text: string
  editor: Editor | null
  onClose: () => void
}) {
  const t = useT()
  const project = useAppStore((state) => state.project)
  const settings = useAppStore((state) => state.settings)
  const pushToast = useAppStore((state) => state.pushToast)
  const setSettingsOpen = useAppStore((state) => state.setSettingsOpen)
  const [selectedAction, setSelectedAction] = useState(action)
  const [customInstruction, setCustomInstruction] = useState('')
  const [extraInstruction, setExtraInstruction] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const actionMeta = AI_ACTION_PROMPTS[selectedAction]
  const isCustom = selectedAction === 'custom'
  const provider = settings.providers.find((item) => item.id === settings.ai.activeProviderId)

  const generate = async (): Promise<void> => {
    if (!project) return
    if (!provider) {
      setSettingsOpen(true)
      pushToast(t('editor.ai.configureProvider'), 'error')
      return
    }
    setLoading(true)
    setError('')
    setResult('')
    try {
      const context = buildProjectContext(project, node.id, settings.ai)
      const baseInstruction = isCustom
        ? customInstruction.trim() || t('editor.ai.defaultInstruction')
        : actionMeta.instruction
      const instruction = extraInstruction.trim()
        ? `${baseInstruction}\n\nINDICACIONES ADICIONALES DEL AUTOR:\n${extraInstruction.trim()}`
        : baseInstruction
      const system =
        'Eres un asistente editorial experto en narrativa de ficción. Trabajas dentro del proyecto de novela del usuario y respetas su voz, sus personajes y su canon. Responde en el idioma del proyecto. No inventes hechos incompatibles con el contexto.'
      const user = `CONTEXTO DEL PROYECTO:\n${context}\n\nFRAGMENTO:\n"""${text || '(sin selección)'}"""\n\nINSTRUCCIÓN:\n${instruction}`
      const response = await window.novelcraft.aiComplete({
        providerId: provider.id,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user }
        ],
        temperature: 0.75,
        maxTokens: 2000
      })
      setResult(response.content.trim())
    } catch (caught) {
      const message = caught instanceof Error ? caught.message.replace(/^Error invoking remote method '[^']+': Error: /, '') : String(caught)
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  const insertResult = (replace: boolean): void => {
    if (!editor || !result) return
    const html = textToHtml(result)
    if (replace && range.from !== range.to) {
      editor.chain().focus().insertContentAt({ from: range.from, to: range.to }, html).run()
    } else {
      editor.chain().focus().insertContentAt(range.to, html).run()
    }
    onClose()
    pushToast(t('editor.ai.textInserted'), 'success')
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={actionMeta?.label || t('editor.ai.customInstructionTitle')}
      subtitle={provider ? `${provider.name} · ${provider.model}` : t('editor.ai.configureProviderHint')}
      size="lg"
      footer={
        <>
          <button className="btn" onClick={onClose}>{t('common.close')}</button>
          {result && (
            <>
              <button
                className="btn"
                onClick={() => {
                  void navigator.clipboard.writeText(result)
                  pushToast(t('editor.ai.resultCopied'), 'success')
                }}
              >
                {t('editor.rich.copy')}
              </button>
              <button className="btn" onClick={() => insertResult(false)}>
                {t('editor.ai.insertAfter')}
              </button>
              <button className="btn btn-primary" onClick={() => insertResult(true)} disabled={range.from === range.to}>
                {t('editor.ai.replaceSelection')}
              </button>
            </>
          )}
          {!result && (
            <button className="btn btn-primary" onClick={() => void generate()} disabled={loading}>
              {loading ? <span className="spinner" /> : <Sparkles size={14} />}
              {loading ? t('editor.ai.generating') : t('editor.ai.generate')}
            </button>
          )}
        </>
      }
    >
      <div className="ai-dialog-body">
        <div className="ai-dialog-options">
          <div className="field">
            <label className="field-label">{t('editor.ai.action')}</label>
            <select
              className="select"
              value={selectedAction}
              onChange={(event) => {
                setSelectedAction(event.target.value)
                setResult('')
                setError('')
              }}
            >
              {(['Reescribir', 'Desarrollar', 'Revisar e idear'] as AiActionMeta['group'][]).map((group) => (
                <optgroup key={group} label={group}>
                  {Object.entries(AI_ACTION_PROMPTS)
                    .filter(([, meta]) => meta.group === group)
                    .map(([key, meta]) => (
                      <option key={key} value={key}>
                        {meta.label}
                      </option>
                    ))}
                </optgroup>
              ))}
              <option value="custom">Instrucción personalizada…</option>
            </select>
            <span className="field-hint">{actionMeta?.instruction || t('editor.ai.actionHint')}</span>
          </div>
          {isCustom && (
            <div className="field mt-12">
              <label className="field-label">{t('editor.ai.yourInstruction')}</label>
              <textarea
                className="textarea"
                value={customInstruction}
                onChange={(event) => setCustomInstruction(event.target.value)}
                placeholder={t('editor.ai.customPlaceholder')}
                rows={3}
              />
            </div>
          )}
          {actionMeta?.allowInstructions && (
            <div className="field mt-12">
              <label className="field-label">{t('editor.ai.extraInstructions')} <span className="faint">{t('editor.ai.optional')}</span></label>
              <textarea
                className="textarea"
                value={extraInstruction}
                onChange={(event) => setExtraInstruction(event.target.value)}
                placeholder={t('editor.ai.extraPlaceholder')}
                rows={3}
              />
            </div>
          )}
        </div>
        <div className="ai-dialog-fragment">
          <div className="field-label">{t('editor.ai.fragment')} {text ? `· ${text.split(/\s+/).length} ${t('common.words')}` : t('editor.ai.noSelection')}</div>
          <div className="ai-fragment-preview">{text || t('editor.ai.cursorAtEnd')}</div>
        </div>
        {error && <div className="inline-error">{error}</div>}
        {result && (
          <div className="ai-dialog-result">
            <div className="field-label">{t('editor.ai.proposal')}</div>
            <textarea className="textarea ai-result-textarea" value={result} onChange={(event) => setResult(event.target.value)} rows={12} />
            <div className="ai-result-note">
              <Sparkles size={11} />
              Revisa siempre las sugerencias: la decisión final sobre tu novela es tuya.
            </div>
          </div>
        )}
        {loading && (
          <div className="ai-loading-panel">
            <span className="spinner lg" />
            <span>La IA está leyendo el contexto de tu novela...</span>
          </div>
        )}
      </div>
    </Modal>
  )
}
