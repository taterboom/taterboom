"use client"
import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import { fill, type Words } from "@/data/words/lang"
import { filled, nextVariable } from "@/lib/commands"

/** A working copy of what PromptSnippets does in any text box, wired to the cat. */
export default function Prompt({ t, onText, onRun, hint, input }: { t: Words; onText(t: string): void; onRun(t: string): void; hint: string; input: React.RefObject<HTMLTextAreaElement | null> }) {
  const w = t.prompt, CHOICES = t.choices, SNIPPETS = t.snippets
  const [text, setText] = useState(""), [open, setOpen] = useState(false), [active, setActive] = useState(0), [variable, setVariable] = useState<{ name: string; value: string } | null>(null)
  const pending = useRef<[number, number] | null>(null)
  const query = /^\s*[/／、]/.test(text) ? text.trim().slice(1).toLowerCase() : null
  const list = SNIPPETS.filter((s) => !query || s.name.toLowerCase().includes(query) || s.content.toLowerCase().includes(query)), shown = open && query !== null

  useEffect(() => {
    const el = input.current
    if (!el || !pending.current) return
    el.focus({ preventScroll: true }); el.setSelectionRange(...pending.current); pending.current = null
  })
  const put = (s: string, sel?: [number, number]) => { if (sel) pending.current = sel; setText(s); onText(s) }

  const insert = (i: number) => {
    const s = list[i]
    if (!s) return
    const v = nextVariable(s.content)
    put(s.content, v ? [v.start, v.end] : [s.content.length, s.content.length]); setVariable(v && { name: v.name, value: v.value }); setOpen(false)
  }
  // first Tab on a variable writes its default and selects it; the next one moves on
  const tab = () => {
    const el = input.current!
    const [a, b] = [el.selectionStart, el.selectionEnd], here = nextVariable(text, 0)
    if (!here) { setVariable(null); return false }
    if (a === here.start && b === here.end && here.value) { put(text.slice(0, a) + here.value + text.slice(b), [a, a + here.value.length]); setVariable({ name: here.name, value: here.value }) }
    else { put(text, [here.start, here.end]); setVariable({ name: here.name, value: here.value }) }
    return true
  }
  const choose = (word: string) => {
    const el = input.current!, here = nextVariable(text, 0)
    let [a, b] = [el.selectionStart, el.selectionEnd]
    if (here && here.name === variable?.name && !(a !== b && CHOICES[variable.name]?.includes(text.slice(a, b)))) { a = here.start; b = here.end }
    if (a === b) return
    const t = text.slice(0, a) + word + text.slice(b), next = nextVariable(t, 0)
    if (next) { put(t, [next.start, next.end]); setVariable({ name: next.name, value: next.value }) } else { put(t, [a, a + word.length]) }
  }
  const run = () => { const t = filled(text).trim(); if (!t || t === "/") return; onRun(t); put(""); setVariable(null); setOpen(false) }
  const slash = () => { put("/", [1, 1]); setOpen(true); setActive(0); setVariable(null) }

  const onKey = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return
    if (shown && list.length) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setActive((active + (e.key === "ArrowDown" ? 1 : list.length - 1)) % list.length); return }
      if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); insert(active); return }
    }
    if (e.key === "Escape") { setOpen(false); setVariable(null); return }
    if (e.key === "Tab" && !e.shiftKey && nextVariable(text)) { e.preventDefault(); tab(); return }
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); run() }
  }
  const words = variable && CHOICES[variable.name]
  return (
    <div className="prompt">
      <div className="field">
        {shown && (
          <ul className="snips" role="listbox" id="snips" aria-label={w.list}>
            {list.map((s, i) => (
              <li key={s.name} id={`snip-${i}`} role="option" aria-selected={i === active} onMouseEnter={() => setActive(i)} onMouseDown={(e) => { e.preventDefault(); insert(i) }}>
                <b>{s.name}</b><span>{s.content.split(/(\{\{[^}]*\}\})/).map((p, k) => (p.startsWith("{{") ? <i key={k}>{p}</i> : p))}</span>
              </li>
            ))}
            {!list.length && <li className="none">{fill(w.none, { "": query })}</li>}
          </ul>
        )}
        <textarea ref={input} rows={1} value={text} placeholder={w.placeholder} aria-label={w.label} role="combobox" aria-expanded={shown} aria-controls="snips" aria-activedescendant={shown && list.length ? `snip-${active}` : undefined} aria-autocomplete="list"
          autoComplete="off" autoCapitalize="off" spellCheck={false} enterKeyHint="send"
          onChange={(e) => { put(e.target.value.replace(/\n/g, "")); setOpen(true); setActive(0) }} onKeyDown={onKey} onBlur={() => setOpen(false)} />
        <button type="button" className="send" onClick={run} disabled={!text.trim() || text.trim() === "/"} aria-label={w.send}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 5V11Q20 14 17 14H5M9 9L4 14L9 19" /></svg></button>
      </div>
      <div className="helps">
        {words && text ? (
          <div className="words" role="group" aria-label={fill(w.choose, { "": variable.name })}>{words.map((x) => <button key={x} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => choose(x)}>{x}</button>)}</div>
        ) : (
          <><button type="button" className="cap" onMouseDown={(e) => e.preventDefault()} onClick={slash} aria-label={w.slash}>/</button><span>{hint}</span></>
        )}
        {words && text && nextVariable(text) && <button type="button" className="cap" onMouseDown={(e) => e.preventDefault()} onClick={tab}>Tab</button>}
      </div>
    </div>
  )
}
