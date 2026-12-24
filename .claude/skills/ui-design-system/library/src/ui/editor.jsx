import { useRef, useState, useEffect, useCallback, useId } from 'react'
import { Bold, Italic, Underline, Strikethrough, List, ListOrdered, Quote, Code2, Link2, Unlink, Undo2, Redo2, RemoveFormatting, Minus, Check, X } from 'lucide-react'
import { cn } from '../lib/cn.js'
import { Button, Tooltip } from './base.jsx'
import { Select } from './forms.jsx'

const blocks = [['p', 'Paragraph'], ['h1', 'Heading 1'], ['h2', 'Heading 2'], ['h3', 'Heading 3']].map(([value, label]) => ({ value, label }))
const safeUrl = (u) => { const t = u.trim(); if (!t) return null; if (/^(https?:|mailto:|tel:|\/|#)/i.test(t)) return t; if (/^[a-z][a-z0-9+.-]*:/i.test(t)) return null; return 'https://' + t }
const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
// DOMParser builds an inert document (no script runs, no image loads); the server has no DOM, so strip tags there.
const textOf = (html) => (typeof DOMParser === 'undefined' ? html.replace(/<[^>]*>/g, ' ') : new DOMParser().parseFromString(html, 'text/html').body.textContent || '')

function Tool({ label, icon: I, active, onClick, disabled }) {
  return (
    <Tooltip content={label} className="shrink-0"><button type="button" aria-label={label} aria-pressed={active === undefined ? undefined : active} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={onClick}
      className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40', active && 'bg-brand-100 text-brand-700 hover:bg-brand-100')}><I size={16} aria-hidden /></button></Tooltip>
  )
}
const Sep = () => <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-slate-200" />

/** WYSIWYG editor (contentEditable). value/onChange use an HTML string. */
export function RichTextEditor({ value, defaultValue = '', onChange, placeholder = 'Start writing…', minHeight = '12rem', maxLength, label = 'Rich text editor', className }) {
  const ref = useRef(); const saved = useRef(null); const last = useRef(null); const id = useId()
  const [html, setHtml] = useState(value ?? defaultValue)
  const [fmt, setFmt] = useState({})
  const [link, setLink] = useState(null) // null | string
  const [focused, setFocused] = useState(false)

  useEffect(() => { if (ref.current) ref.current.innerHTML = value ?? defaultValue }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (value !== undefined && ref.current && value !== ref.current.innerHTML && document.activeElement !== ref.current) { ref.current.innerHTML = value; setHtml(value) } }, [value])

  const inside = () => { const s = window.getSelection(); return s.rangeCount && ref.current?.contains(s.anchorNode) }
  const refresh = useCallback(() => {
    if (!inside()) return
    last.current = window.getSelection().getRangeAt(0).cloneRange()
    const q = (c) => { try { return document.queryCommandState(c) } catch { return false } }
    let block = 'p'; try { block = (document.queryCommandValue('formatBlock') || 'p').toLowerCase().replace(/[<>]/g, '') } catch { /* ignore */ }
    let node = window.getSelection().anchorNode; node = node?.nodeType === 3 ? node.parentElement : node
    setFmt({ bold: q('bold'), italic: q('italic'), underline: q('underline'), strike: q('strikeThrough'), ul: q('insertUnorderedList'), ol: q('insertOrderedList'), quote: block === 'blockquote', code: block === 'pre', link: !!node?.closest?.('a'), block: ['h1', 'h2', 'h3'].includes(block) ? block : 'p' })
  }, [])
  useEffect(() => { document.addEventListener('selectionchange', refresh); return () => document.removeEventListener('selectionchange', refresh) }, [refresh])

  const emit = () => { const h = ref.current.innerHTML === '<br>' ? '' : ref.current.innerHTML; setHtml(h); onChange?.(h) }
  const run = (cmd, arg) => { ref.current.focus(); document.execCommand(cmd, false, arg); emit(); refresh() }
  // The style list takes focus from the text, so put the last selection back before formatting.
  const setBlock = (tag) => {
    const r = last.current; ref.current.focus()
    if (r && ref.current.contains(r.startContainer)) { const s = window.getSelection(); s.removeAllRanges(); s.addRange(r) }
    run('formatBlock', tag)
  }
  const toggleBlock = (tag) => run('formatBlock', fmt.block === tag || (tag === 'blockquote' && fmt.quote) || (tag === 'pre' && fmt.code) ? 'p' : tag)
  const openLink = () => {
    const s = window.getSelection(); if (s.rangeCount && inside()) saved.current = s.getRangeAt(0).cloneRange()
    let node = s.anchorNode; node = node?.nodeType === 3 ? node.parentElement : node
    setLink(node?.closest?.('a')?.getAttribute('href') || '')
  }
  const applyLink = (e) => {
    e?.preventDefault()
    const url = safeUrl(link || ''); if (!url) return
    ref.current.focus(); const s = window.getSelection(); s.removeAllRanges(); if (saved.current) s.addRange(saved.current)
    if (s.isCollapsed) document.execCommand('insertHTML', false, `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)}</a>`)
    else { document.execCommand('createLink', false, url); ref.current.querySelectorAll('a').forEach((a) => { a.target = '_blank'; a.rel = 'noopener noreferrer' }) }
    emit(); setLink(null)
  }
  const plain = textOf(html).replace(/\u00a0/g, ' ')
  const words = plain.trim() ? plain.trim().split(/\s+/).length : 0
  const empty = !plain.trim() && !/<(img|hr|li)/.test(html)
  const over = maxLength && plain.length > maxLength

  return (
    <div className={cn('overflow-hidden rounded-lg border bg-white shadow-xs transition-colors', focused ? 'border-brand-600 ring-2 ring-brand-200' : 'border-slate-300', className)}>
      <div role="toolbar" aria-label={`${label} formatting`} aria-controls={id} className="scroll-thin flex items-center gap-0.5 overflow-x-auto border-b border-slate-200 bg-slate-50 p-1.5 sm:flex-wrap">
        <div className="mr-1 w-28 shrink-0"><Select aria-label="Text style" options={blocks} value={fmt.block || 'p'} onChange={setBlock} menuWidth={144} className="h-8 px-2 text-slate-700" /></div>
        <Tool label="Bold" icon={Bold} active={!!fmt.bold} onClick={() => run('bold')} />
        <Tool label="Italic" icon={Italic} active={!!fmt.italic} onClick={() => run('italic')} />
        <Tool label="Underline" icon={Underline} active={!!fmt.underline} onClick={() => run('underline')} />
        <Tool label="Strikethrough" icon={Strikethrough} active={!!fmt.strike} onClick={() => run('strikeThrough')} />
        <Sep />
        <Tool label="Bulleted list" icon={List} active={!!fmt.ul} onClick={() => run('insertUnorderedList')} />
        <Tool label="Numbered list" icon={ListOrdered} active={!!fmt.ol} onClick={() => run('insertOrderedList')} />
        <Tool label="Quote" icon={Quote} active={!!fmt.quote} onClick={() => toggleBlock('blockquote')} />
        <Tool label="Code block" icon={Code2} active={!!fmt.code} onClick={() => toggleBlock('pre')} />
        <Tool label="Divider" icon={Minus} onClick={() => run('insertHorizontalRule')} />
        <Sep />
        <Tool label="Link" icon={Link2} active={!!fmt.link || link !== null} onClick={() => (link === null ? openLink() : setLink(null))} />
        <Tool label="Remove link" icon={Unlink} disabled={!fmt.link} onClick={() => run('unlink')} />
        <Sep />
        <Tool label="Undo" icon={Undo2} onClick={() => run('undo')} />
        <Tool label="Redo" icon={Redo2} onClick={() => run('redo')} />
        <Tool label="Clear formatting" icon={RemoveFormatting} onClick={() => { run('removeFormat'); run('formatBlock', 'p') }} />
      </div>
      {link !== null && (
        <form onSubmit={applyLink} className="flex items-center gap-2 border-b border-slate-200 bg-white p-2">
          <input autoFocus aria-label="Link URL" value={link} onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && setLink(null)} placeholder="https://example.com" className="h-9 min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-200" />
          <Button type="submit" size="sm" leftIcon={Check} disabled={!safeUrl(link)}>Apply</Button>
          <Button type="button" size="icon-sm" variant="ghost" aria-label="Cancel link" onClick={() => setLink(null)}><X size={16} /></Button>
        </form>
      )}
      <div className="relative">
        {empty && <p aria-hidden className="pointer-events-none absolute left-4 top-3 text-slate-400">{placeholder}</p>}
        <div ref={ref} id={id} role="textbox" aria-multiline="true" aria-label={label} contentEditable suppressContentEditableWarning spellCheck
          onInput={emit} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          onPaste={(e) => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')) }}
          className="rte-content scroll-thin overflow-auto px-4 py-3 text-slate-800 focus:outline-none" style={{ minHeight }} />
      </div>
      <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500">
        <span>{words} {words === 1 ? 'word' : 'words'}</span>
        <span className={cn('tabular-nums', over && 'font-medium text-danger-600')}>{plain.length}{maxLength ? ` / ${maxLength}` : ''} characters</span>
      </div>
    </div>
  )
}
