import { useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import {
  BookCheck,
  BookMarked,
  BookOpen,
  Check,
  Download,
  FileCode2,
  FileText,
  FileType2,
  Loader2,
  Printer,
  Sparkles
} from 'lucide-react'
import TurndownService from 'turndown'
import type { BookSection, CoverFrame, DocumentNode, ManuscriptFormat, PrintOptions } from '@shared/types'
import {
  countWords,
  getChapterHeadings,
  placeBookSections,
  coverImageStyle,
  normalizeCoverFrame,
  getEnabledBookSections,
  formatNumber,
  getManuscriptChapters,
  getManuscriptScenes,
  stripHtml
} from '@shared/project'
import { useAppStore } from '../../store/useAppStore'
import { useT } from '../../i18n'
import { Switch } from '../ui/Modal'

interface CompileOptions {
  coverPage: boolean
  titlePage: boolean
  sections: boolean
  chapterTitles: boolean
  sceneTitles: boolean
  sceneSeparators: boolean
  finalOnly: boolean
  synopsis: boolean
  sectionLabels: boolean
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function sanitizeContent(html: string): string {
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')
  doc.querySelectorAll('script, iframe, object, embed, link, meta, style').forEach((element) => element.remove())
  doc.body.querySelectorAll('*').forEach((element) => {
    for (const attribute of Array.from(element.attributes)) {
      if (attribute.name.startsWith('on')) element.removeAttribute(attribute.name)
      if (attribute.name === 'href' && attribute.value.trim().toLowerCase().startsWith('javascript:')) {
        element.removeAttribute('href')
      }
    }
  })
  return doc.body.innerHTML
}

function headingParts(label: string, title: string): { kicker: string; title: string } {
  const sameAsLabel = label && title.trim().toLowerCase() === label.toLowerCase()
  return { kicker: label, title: sameAsLabel ? '' : title }
}

function buildMarkdown(
  title: string,
  author: string,
  genre: string,
  synopsis: string,
  chapters: Array<{ chapter: DocumentNode; scenes: DocumentNode[] }>,
  options: CompileOptions,
  lang: 'es' | 'en' = 'es'
): string {
  const turndown = new TurndownService({
    headingStyle: 'atx',
    bulletListMarker: '-',
    emDelimiter: '*',
    codeBlockStyle: 'fenced'
  })
  turndown.addRule('paragraphSpacing', {
    filter: 'p',
    replacement: (content) => `\n\n${content.trim()}\n\n`
  })
  const parts: string[] = []
  if (options.titlePage) {
    parts.push(`# ${title}\n\n${author ? `**${author}**\n\n` : ''}${genre ? `*${genre}*\n\n` : ''}`)
  }
  if (options.synopsis && synopsis.trim()) {
    parts.push(`## ${lang === 'en' ? 'Synopsis' : 'Sinopsis'}\n\n${synopsis.trim()}\n\n`)
  }
  const mdHeadings = getChapterHeadings(chapters.map((entry) => entry.chapter), lang)
  let mdIndex = 0
  for (const { chapter, scenes } of chapters) {
    if (options.chapterTitles) {
      const { kicker, title: headingTitle } = headingParts(mdHeadings[mdIndex].label, chapter.title)
      const text = [kicker, headingTitle].filter(Boolean).join('. ')
      parts.push(`\n\n# ${text}\n\n`)
    }
    if (chapter.summary && options.synopsis) parts.push(`*${chapter.summary}*\n\n`)
    for (const scene of scenes) {
      if (options.sceneTitles) parts.push(`\n\n## ${scene.title}\n\n`)
      else if (options.sceneSeparators) parts.push('\n\n---\n\n')
      parts.push(turndown.turndown(sanitizeContent(scene.content)))
      parts.push('\n\n')
    }
    mdIndex++
  }
  return parts.join('').replace(/\n{4,}/g, '\n\n\n').trim() + '\n'
}

function buildEpubChapters(
  chapters: Array<{ chapter: DocumentNode; scenes: DocumentNode[] }>,
  options: CompileOptions,
  lang: 'es' | 'en' = 'es'
): Array<{ title: string; html: string }> {
  const headings = getChapterHeadings(chapters.map((entry) => entry.chapter), lang)
  return chapters.map(({ chapter, scenes }, chapterIndex) => {
    const parts: string[] = []
    const { kicker, title: headingTitle } = headingParts(headings[chapterIndex].label, chapter.title)
    if (options.chapterTitles) {
      const text = [kicker, headingTitle].filter(Boolean).join('. ')
      parts.push(`<h1>${escapeHtml(text)}</h1>`)
    }
    if (chapter.summary && options.synopsis) {
      parts.push(`<p class="chapter-summary"><em>${escapeHtml(chapter.summary)}</em></p>`)
    }
    for (const scene of scenes) {
      if (options.sceneSeparators) parts.push('<p class="scene-separator">⁂</p>')
      if (options.sceneTitles) parts.push(`<h2 class="scene-title">${escapeHtml(scene.title)}</h2>`)
      parts.push(`<div class="scene-content">${sanitizeContent(scene.content)}</div>`)
    }
    return {
      title: options.chapterTitles ? chapter.title : headings[chapterIndex].label || chapter.title,
      html: parts.join('') || '<p></p>'
    }
  })
}

function coverFrameStyle(frame?: Partial<CoverFrame> | null): CSSProperties {
  const { fit, zoom, offsetX, offsetY } = normalizeCoverFrame(frame)
  return {
    objectFit: fit === 'fill' ? 'fill' : fit,
    transform: `translate(${offsetX}%, ${offsetY}%) scale(${zoom})`,
    transformOrigin: 'center center'
  }
}

function sectionLabel(section: BookSection, lang: 'es' | 'en'): string {
  if (lang === 'en') {
    const english: Record<string, string> = {
      dedication: 'Dedication',
      epigraph: 'Epigraph',
      acknowledgments: 'Acknowledgements',
      authorNote: "Author's note",
      aboutAuthor: 'About the author'
    }
    if (english[section.kind]) return english[section.kind]
  }
  return section.title
}

function PreviewSection({ section, showLabel = true, lang = 'es' }: { section: BookSection; showLabel?: boolean; lang?: 'es' | 'en' }): ReactNode {
  return (
    <div className="preview-book-section">
      {showLabel && <h3>{sectionLabel(section, lang)}</h3>}
      <p>{section.body}</p>
    </div>
  )
}

function sectionHtml(section: BookSection, showLabel = true, lang: 'es' | 'en' = 'es'): string {
  const label = showLabel ? `<h2>${escapeHtml(sectionLabel(section, lang))}</h2>` : ''
  return `<section class="book-section">${label}<p>${escapeHtml(section.body).replace(/\n/g, '<br>')}</p></section>`
}

function buildPrintHtml(
  projectTitle: string,
  author: string,
  genre: string,
  synopsis: string,
  coverImage: string,
  chapters: Array<{ chapter: DocumentNode; scenes: DocumentNode[] }>,
  options: CompileOptions,
  bookSections: BookSection[] = [],
  coverFrame?: CoverFrame | null,
  lang: 'es' | 'en' = 'es',
  print?: PrintOptions
): string {
  const coverPageHtml =
    options.coverPage && coverImage
      ? `<section class="cover-page"><img class="cover-page-image" style="${coverImageStyle(coverFrame)}" src="${coverImage.replace(/"/g, '&quot;')}" alt="Portada"></section>`
      : ''
  const titlePage = options.titlePage
    ? `<section class="title-page"><p class="title-kicker">${lang === 'en' ? 'Novel' : 'Novela'}</p><h1>${escapeHtml(projectTitle)}</h1><p class="title-author">${escapeHtml(author || '')}</p><p class="title-genre">${escapeHtml(genre)}</p><div class="title-rule"></div></section>`
    : ''
  const placed = placeBookSections(options.sections ? bookSections : [])
  const withLabel = (section: BookSection): string => sectionHtml(section, options.sectionLabels, lang)
  const sectionsHtml = placed.front.map(withLabel).join('')
  const backSectionsHtml = placed.back.map(withLabel).join('')
  const synopsisBlock =
    options.synopsis && synopsis.trim()
      ? `<section class="synopsis-page"><h2>${lang === 'en' ? 'Synopsis' : 'Sinopsis'}</h2><p>${escapeHtml(synopsis).replace(/\n/g, '<br>')}</p></section>`
      : ''
  const headings = getChapterHeadings(chapters.map((entry) => entry.chapter), lang)
  const body = chapters
    .map(({ chapter, scenes }, chapterIndex) => {
      const { kicker, title: headingTitle } = headingParts(headings[chapterIndex].label, chapter.title)
      const chapterHeading = options.chapterTitles
        ? `<header class="chapter-heading">${kicker ? `<p class="chapter-number">${escapeHtml(kicker)}</p>` : ''}${headingTitle ? `<h2>${escapeHtml(headingTitle)}</h2>` : ''}</header>`
        : ''
      const sceneHtml = scenes
        .map((scene) => {
          const sceneTitle = options.sceneTitles ? `<h3 class="scene-title">${escapeHtml(scene.title)}</h3>` : ''
          const separator = options.sceneSeparators ? '<div class="scene-separator">⁂</div>' : ''
          return `${separator}${sceneTitle}<div class="scene-content">${sanitizeContent(scene.content)}</div>`
        })
        .join('')
      return `<section class="chapter">${chapterHeading}${sceneHtml}</section>`
    })
    .join('')
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>${escapeHtml(projectTitle)}</title>
<style>
@page { size: ${print?.pageSize || 'A4'}; margin: ${print?.margin === 'narrow' ? '14mm 16mm 16mm 16mm' : print?.margin === 'wide' ? '30mm 32mm 32mm 32mm' : '22mm 24mm 24mm 24mm'}; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: #fff; color: #1e1b17; }
body { font-family: Georgia, 'Times New Roman', serif; font-size: ${print?.fontSize || 11.5}pt; line-height: ${print?.lineHeight || 1.75}; }
.cover-page { height: 100vh; width: 100%; margin: 0; padding: 0; overflow: hidden; page-break-after: always; break-after: page; }
.cover-page-image { display: block; width: 100%; height: 100vh; margin: 0; }
.book-section { page-break-before: always; padding-top: 22vh; text-align: center; max-width: 78%; margin: 0 auto; }
.book-section h2 { font-family: Helvetica, Arial, sans-serif; font-size: 9pt; letter-spacing: .28em; text-transform: uppercase; color: #a2835b; margin-bottom: 26pt; }
.book-section p { font-style: italic; font-size: 12pt; line-height: 1.9; color: #3f3a33; }
.title-page { height: 92vh; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; page-break-after: always; }
.title-kicker { font-family: Helvetica, Arial, sans-serif; font-size: 8pt; letter-spacing: .35em; text-transform: uppercase; color: #8b6b45; margin-bottom: 26pt; }
.title-page h1 { font-size: 34pt; font-weight: normal; letter-spacing: -.02em; margin: 0 0 16pt; max-width: 80%; line-height: 1.1; }
.title-author { font-size: 14pt; letter-spacing: .06em; color: #4d463d; }
.title-genre { font-family: Helvetica, Arial, sans-serif; font-size: 9pt; text-transform: uppercase; letter-spacing: .17em; color: #9a8d7d; margin-top: 7pt; }
.title-rule { width: 36pt; height: 1px; background: #b9905d; margin: 30pt 0; }
.title-mark { font-family: Helvetica, Arial, sans-serif; font-size: 7.5pt; letter-spacing: .25em; text-transform: uppercase; color: #b0a596; }
.synopsis-page { page-break-after: always; padding-top: 15vh; max-width: 85%; margin: 0 auto; }
.synopsis-page h2 { font-size: 20pt; font-weight: normal; margin-bottom: 16pt; }
.synopsis-page p { font-style: italic; color: #4a433a; }
.chapter { page-break-before: always; }
.chapter:first-of-type { page-break-before: auto; }
.chapter-heading { text-align: center; margin: 8vh 0 9vh; }
.chapter-number { font-family: Helvetica, Arial, sans-serif; font-size: 8pt; letter-spacing: .24em; text-transform: uppercase; color: #a2835b; margin-bottom: 9pt; }
.chapter-heading h2 { font-size: 24pt; font-weight: normal; letter-spacing: -.015em; margin: 0; }
.scene-title { font-size: 13pt; font-weight: normal; font-style: italic; text-align: center; margin: 22pt 0 14pt; color: #5c5348; }
.scene-content p { margin: 0 0 0.2em; text-indent: ${print?.indent === false ? '0' : '1.5em'}; text-align: justify; orphans: 3; widows: 3; }
.scene-content p:first-child { text-indent: 0; }
.scene-content p:first-child::first-letter { font-size: 2.3em; float: left; line-height: .85; padding-right: .08em; padding-top: .08em; }
.scene-content h1, .scene-content h2, .scene-content h3 { font-weight: normal; margin: 1.2em 0 .5em; text-align: left; }
.scene-content blockquote { margin: 1em 2em; font-style: italic; border-left: 2px solid #d8c8b3; padding-left: 1em; }
.scene-content ul, .scene-content ol { margin: .8em 0; }
.scene-content hr { border: none; text-align: center; margin: 1.5em 0; }
.scene-content hr::after { content: '⁂'; letter-spacing: 1em; }
.scene-separator { text-align: center; margin: 23pt 0 10pt; color: #9c8f7e; font-size: 12pt; }
</style>
</head>
<body>
${coverPageHtml}
${titlePage}
${sectionsHtml}
${synopsisBlock}
${body}
${backSectionsHtml}
</body>
</html>`
}

const FORMATS = [
  { format: 'pdf' as const, label: 'PDF', descriptionKey: 'publish.format.pdf.desc', icon: FileType2 },
  { format: 'epub' as const, label: 'EPUB', descriptionKey: 'publish.format.epub.desc', icon: BookMarked },
  { format: 'html' as const, label: 'HTML', descriptionKey: 'publish.format.html.desc', icon: FileCode2 },
  { format: 'markdown' as const, label: 'Markdown', descriptionKey: 'publish.format.markdown.desc', icon: FileText },
  { format: 'txt' as const, label: 'Texto', descriptionKey: 'publish.format.txt.desc', icon: FileText }
]

export function PublishView() {
  const t = useT()
  const project = useAppStore((state) => state.project)
  const lang: 'es' | 'en' = (project?.language || '').toLowerCase().startsWith('en') ? 'en' : 'es'
  const pushToast = useAppStore((state) => state.pushToast)
  const coverPage = useAppStore((state) => state.publishCoverPage)
  const setCoverPage = useAppStore((state) => state.setPublishCoverPage)
  const [options, setOptions] = useState<CompileOptions>({
    coverPage: true,
    titlePage: true,
    sections: true,
    chapterTitles: true,
    sceneTitles: false,
    sceneSeparators: true,
    finalOnly: false,
    synopsis: true,
    sectionLabels: true
  })
  const [previewMode, setPreviewMode] = useState<'page' | 'markdown'>('page')
  const [exporting, setExporting] = useState('')
  const [print, setPrint] = useState<PrintOptions>({
    pageSize: 'A4',
    margin: 'normal',
    lineHeight: 1.75,
    fontSize: 11.5,
    indent: true,
    pageNumbers: true
  })
  const effectiveOptions = { ...options, coverPage }

  const compiled = useMemo(() => {
    if (!project)
      return { chapters: [], words: 0, scenes: 0, markdown: '', html: '', epubChapters: [], previewHeadings: [], bookSections: [], placed: { front: [], back: [] } }
    const chapters = getManuscriptChapters(project)
      .map((chapter) => ({
        chapter,
        scenes: Object.values(project.nodes)
          .filter((node) => node.parentId === chapter.id && node.type === 'scene')
          .sort((a, b) => a.order - b.order)
          .filter((scene) => scene.content && (!options.finalOnly || scene.status === 'final'))
      }))
      .filter(({ scenes }) => scenes.length > 0)
    const words = chapters.reduce((total, { scenes }) => total + scenes.reduce((count, scene) => count + countWords(scene.content), 0), 0)
    const sceneCount = chapters.reduce((total, { scenes }) => total + scenes.length, 0)
    const markdown = buildMarkdown(project.title, project.author, project.genre, project.synopsis, chapters, options, lang)
    const bookSections = getEnabledBookSections(project)
    const html = buildPrintHtml(
      project.title,
      project.author,
      project.genre,
      project.synopsis,
      project.coverImage || '',
      chapters,
      effectiveOptions,
      bookSections,
      project.coverFrame,
      lang,
      print
    )
    const epubChapters = buildEpubChapters(chapters, options, lang)
    const previewHeadings = getChapterHeadings(chapters.map((entry) => entry.chapter), lang)
    const placed = placeBookSections(bookSections)
    return { chapters, words, scenes: sceneCount, markdown, html, epubChapters, previewHeadings, bookSections, placed }
  }, [project, options, lang, coverPage, print])

  if (!project) return null
  const allScenes = getManuscriptScenes(project)
  const finalScenes = allScenes.filter((scene) => scene.status === 'final')
  const pages = Math.max(1, Math.ceil(compiled.words / 300))

  const toggle = (key: keyof CompileOptions): void => {
    if (key === 'coverPage') {
      setCoverPage(!coverPage)
      return
    }
    setOptions((current) => ({ ...current, [key]: !current[key] }))
  }

  const printBook = async (): Promise<void> => {
    setExporting('print')
    try {
      const result = await window.novelcraft.printManuscript({ html: compiled.html, print })
      if (result.printed) pushToast(t('publish.toast.printed'), 'success')
    } catch (error) {
      pushToast(error instanceof Error ? error.message : String(error), 'error')
    } finally {
      setExporting('')
    }
  }

  const exportBook = async (format: ManuscriptFormat): Promise<void> => {
    setExporting(format)
    try {
      const result = await window.novelcraft.exportManuscript({
        html: compiled.html,
        markdown: compiled.markdown,
        title: project.title,
        coverImage: project.coverImage,
        format,
        print,
        epub: {
          author: project.author,
          genre: project.genre,
          language: project.language,
          synopsis: project.synopsis,
          includeTitlePage: options.titlePage,
          sectionLabels: options.sectionLabels,
          frontMatter: options.sections
            ? compiled.bookSections.map((section) => ({
                title: section.title,
                body: section.body,
                placement: section.placement?.at === 'back' ? 'back' : 'front',
                kind: section.kind
              }))
            : [],
          chapters: compiled.epubChapters
        }
      })
      if (!result.canceled) pushToast(`${t('publish.toast.exported')}${result.filePath ? `: ${result.filePath}` : ''}`, 'success')
    } catch (error) {
      pushToast(error instanceof Error ? error.message : String(error), 'error')
    } finally {
      setExporting('')
    }
  }

  return (
    <div className="publish-view">
      <header className="publish-header">
        <div>
          <div className="card-eyebrow">{t('publish.eyebrow')}</div>
          <h1>{t('publish.title')}</h1>
          <p>{t('publish.subtitle')}</p>
        </div>
        <div className="publish-header-stats">
          <div><strong>{formatNumber(compiled.words)}</strong><span>{t('common.words')}</span></div>
          <div><strong>{compiled.chapters.length}</strong><span>{t('common.chapters')}</span></div>
          <div><strong>~{pages}</strong><span>{t('publish.pages')}</span></div>
        </div>
      </header>

      <div className="publish-layout">
        <aside className="publish-options">
          <div className="publish-option-group">
            <h3>{t('publish.content')}</h3>
            <div className="publish-toggle-row">
              <div><strong>{t('publish.coverImage')}</strong><span>{project.coverImage ? t('publish.coverImageOn') : t('publish.coverImageOff')}</span></div>
              <Switch checked={coverPage} onChange={() => toggle('coverPage')} />
            </div>
            <div className="publish-toggle-row">
              <div><strong>{t('publish.titlePage')}</strong><span>{t('publish.titlePageDesc')}</span></div>
              <Switch checked={options.titlePage} onChange={() => toggle('titlePage')} />
            </div>
            <div className="publish-toggle-row">
              <div><strong>{t('publish.sections')}</strong><span>{compiled.bookSections.length ? `${compiled.bookSections.length} ${t('publish.sectionsActive')}: ${compiled.bookSections.map((section) => sectionLabel(section, lang)).join(', ')}` : t('publish.sectionsEmpty')}</span></div>
              <Switch checked={options.sections} onChange={() => toggle('sections')} />
            </div>
            <div className="publish-toggle-row">
              <div><strong>{t('publish.sectionLabels')}</strong><span>{t('publish.sectionLabelsDesc')}</span></div>
              <Switch checked={options.sectionLabels} onChange={() => toggle('sectionLabels')} />
            </div>
            <div className="publish-toggle-row">
              <div><strong>{t('publish.synopsis')}</strong><span>{t('publish.synopsisDesc')}</span></div>
              <Switch checked={options.synopsis} onChange={() => toggle('synopsis')} />
            </div>
            <div className="publish-toggle-row">
              <div><strong>{t('publish.chapterTitles')}</strong><span>{t('publish.chapterTitlesDesc')}</span></div>
              <Switch checked={options.chapterTitles} onChange={() => toggle('chapterTitles')} />
            </div>
            <div className="publish-toggle-row">
              <div><strong>{t('publish.sceneTitles')}</strong><span>{t('publish.sceneTitlesDesc')}</span></div>
              <Switch checked={options.sceneTitles} onChange={() => toggle('sceneTitles')} />
            </div>
            <div className="publish-toggle-row">
              <div><strong>{t('publish.separators')}</strong><span>{t('publish.separatorsDesc')}</span></div>
              <Switch checked={options.sceneSeparators} onChange={() => toggle('sceneSeparators')} />
            </div>
            <div className="publish-toggle-row">
              <div><strong>{t('publish.finalOnly')}</strong><span>{finalScenes.length} {t('publish.of')} {allScenes.length} {t('publish.markedFinal')}</span></div>
              <Switch checked={options.finalOnly} onChange={() => toggle('finalOnly')} />
            </div>
          </div>

          <div className="publish-option-group">
            <h3>{t('publish.printOptions')}</h3>
            <div className="print-option-row">
              <label>{t('publish.print.pageSize')}</label>
              <select className="select sm" value={print.pageSize} onChange={(event) => setPrint((current) => ({ ...current, pageSize: event.target.value as PrintOptions['pageSize'] }))}>
                <option value="A4">A4</option>
                <option value="A5">A5</option>
                <option value="Letter">Letter</option>
              </select>
            </div>
            <div className="print-option-row">
              <label>{t('publish.print.margin')}</label>
              <select className="select sm" value={print.margin} onChange={(event) => setPrint((current) => ({ ...current, margin: event.target.value as PrintOptions['margin'] }))}>
                <option value="narrow">{t('publish.print.marginNarrow')}</option>
                <option value="normal">{t('publish.print.marginNormal')}</option>
                <option value="wide">{t('publish.print.marginWide')}</option>
              </select>
            </div>
            <div className="print-option-row">
              <label>{t('publish.print.fontSize')}</label>
              <input type="range" min={9} max={14} step={0.5} value={print.fontSize} onChange={(event) => setPrint((current) => ({ ...current, fontSize: Number(event.target.value) }))} />
              <span className="cover-frame-value">{print.fontSize}pt</span>
            </div>
            <div className="print-option-row">
              <label>{t('publish.print.lineHeight')}</label>
              <input type="range" min={1.4} max={2.2} step={0.05} value={print.lineHeight} onChange={(event) => setPrint((current) => ({ ...current, lineHeight: Number(event.target.value) }))} />
              <span className="cover-frame-value">{print.lineHeight.toFixed(2)}</span>
            </div>
            <div className="publish-toggle-row">
              <div><strong>{t('publish.print.indent')}</strong><span>{t('publish.print.indentDesc')}</span></div>
              <Switch checked={print.indent} onChange={() => setPrint((current) => ({ ...current, indent: !current.indent }))} />
            </div>
            <div className="publish-toggle-row">
              <div><strong>{t('publish.print.pageNumbers')}</strong><span>{t('publish.print.pageNumbersDesc')}</span></div>
              <Switch checked={print.pageNumbers} onChange={() => setPrint((current) => ({ ...current, pageNumbers: !current.pageNumbers }))} />
            </div>
          </div>

          <div className="publish-option-group">
            <h3>{t('publish.outputFormat')}</h3>
            <div className="format-grid">
              {FORMATS.map(({ format, label, descriptionKey, icon: Icon }) => (
                <button className="format-card" key={format} onClick={() => void exportBook(format)} disabled={Boolean(exporting)}>
                  {exporting === format ? <Loader2 size={17} className="spin" style={{ animation: 'spin 800ms linear infinite' }} /> : <Icon size={17} />}
                  <span>
                    <strong>{label}</strong>
                    <small>{t(descriptionKey)}</small>
                  </span>
                  <Download size={12} />
                </button>
              ))}
            </div>
          </div>

          <div className="publish-readiness">
            <div className="publish-readiness-head">
              <BookCheck size={14} />
              <strong>{t('publish.readiness')}</strong>
            </div>
            <div className="readiness-row">
              <span className={project.synopsis ? 'good' : ''}>{project.synopsis ? <Check size={11} /> : '○'}</span>
              {t('publish.synopsis')}
            </div>
            <div className="readiness-row">
              <span className={compiled.scenes > 0 ? 'good' : ''}>{compiled.scenes > 0 ? <Check size={11} /> : '○'}</span>
              {t('publish.readiness.scenes')} ({compiled.scenes})
            </div>
            <div className="readiness-row">
              <span className={finalScenes.length > 0 ? 'good' : ''}>{finalScenes.length > 0 ? <Check size={11} /> : '○'}</span>
              {t('publish.readiness.finalScenes')} ({finalScenes.length})
            </div>
            {options.finalOnly && compiled.scenes === 0 && (
              <div className="publish-warning">{t('publish.warning')}</div>
            )}
          </div>
        </aside>

        <section className="publish-preview-panel">
          <div className="publish-preview-head">
            <div className="segmented">
              <button className={previewMode === 'page' ? 'active' : ''} onClick={() => setPreviewMode('page')}>
                <BookOpen size={11} style={{ verticalAlign: -1, marginRight: 4 }} />
                {t('publish.pageView')}
              </button>
              <button className={previewMode === 'markdown' ? 'active' : ''} onClick={() => setPreviewMode('markdown')}>
                <FileCode2 size={11} style={{ verticalAlign: -1, marginRight: 4 }} />
                {t('publish.markdown')}
              </button>
            </div>
            <div className="publish-preview-meta">
              <span>
                <Printer size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
                {print.pageSize} · ~{pages} {t('publish.pages')}
              </span>
              <button className="btn sm" onClick={printBook} disabled={exporting === 'print'}>
                <Printer size={12} />
                {t('publish.printButton')}
              </button>
            </div>
          </div>
          <div className="publish-preview-scroll">
            {previewMode === 'page' ? (
              <div
                className="publish-paper"
                style={{
                  fontSize: `${print.fontSize}px`,
                  lineHeight: print.lineHeight,
                  padding: print.margin === 'narrow' ? '40px 42px 48px' : print.margin === 'wide' ? '72px 76px 84px' : '55px 58px 68px',
                  width: print.pageSize === 'A5' ? 'min(100%, 520px)' : print.pageSize === 'Letter' ? 'min(100%, 660px)' : 'min(100%, 645px)'
                }}
              >
                {effectiveOptions.coverPage && project.coverImage && (
                  <div className="preview-cover-page">
                    <img
                      src={project.coverImage}
                      alt={`${t('common.coverAlt')} · ${project.title}`}
                      style={coverFrameStyle(project.coverFrame)}
                    />
                  </div>
                )}
                {options.titlePage && (
                  <div className="preview-title-page">
                    <span className="preview-kicker">{lang === 'en' ? 'Novel' : 'Novela'}</span>
                    <h1>{project.title}</h1>
                    <p>{project.author}</p>
                    <small>{project.genre}</small>
                    <div className="preview-title-rule" />
                  </div>
                )}
                {options.sections &&
                  compiled.placed.front.map((section) => (
                    <PreviewSection section={section} key={section.id} showLabel={options.sectionLabels} lang={lang} />
                  ))}
                {options.synopsis && project.synopsis && (
                  <div className="preview-synopsis">
                    <h3>{t('publish.synopsis')}</h3>
                    <p>{project.synopsis}</p>
                  </div>
                )}
                {compiled.chapters.map(({ chapter, scenes }, chapterIndex) => {
                  const heading = headingParts(compiled.previewHeadings[chapterIndex].label, chapter.title)
                  return (
                  <div className="preview-chapter" key={chapter.id}>
                    {options.chapterTitles && (
                      <header>
                        {heading.kicker && <span>{heading.kicker}</span>}
                        {heading.title && <h2>{heading.title}</h2>}
                      </header>
                    )}
                    {scenes.map((scene) => (
                      <div className="preview-scene" key={scene.id}>
                        {options.sceneSeparators && <div className="preview-scene-sep">⁂</div>}
                        {options.sceneTitles && <h3>{scene.title}</h3>}
                        <div
                          className={`preview-scene-content ${print.indent ? '' : 'no-indent'}`}
                          dangerouslySetInnerHTML={{ __html: sanitizeContent(scene.content) }}
                        />
                      </div>
                    ))}
                  </div>
                  )
                })}
                {options.sections &&
                  compiled.placed.back.map((section) => (
                    <PreviewSection section={section} key={section.id} showLabel={options.sectionLabels} lang={lang} />
                  ))}
                {!compiled.chapters.length && (
                  <div className="publish-empty-preview">
                    <Sparkles size={20} />
                    <p>{t('publish.emptyPreview')}</p>
                  </div>
                )}
              </div>
            ) : (
              <pre className="publish-markdown">{compiled.markdown}</pre>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
