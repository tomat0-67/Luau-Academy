import { useEffect, useRef } from 'react'
import { basicSetup, EditorView } from 'codemirror'
import { luau } from '@fazelstudio/codemirror-lang-luau'
import { autocompletion, completeFromList } from '@codemirror/autocomplete'
import { indentUnit, syntaxTree } from '@codemirror/language'
import { linter, lintGutter } from '@codemirror/lint'
import { openSearchPanel } from '@codemirror/search'
import './playground.css'

const completions = completeFromList([
  ...['local', 'function', 'return', 'if', 'then', 'else', 'elseif', 'end', 'for', 'in', 'do', 'while', 'repeat', 'until', 'continue', 'type', 'export', 'and', 'or', 'not', 'nil', 'true', 'false'].map((label) => ({ label, type: 'keyword' })),
  ...['print', 'warn', 'pairs', 'ipairs', 'typeof', 'tostring', 'tonumber', 'Instance', 'workspace', 'game'].map((label) => ({ label, type: 'variable' })),
])

export function PlaygroundEditor({ initialValue, onChange, searchRequest }: {
  initialValue: string; onChange: (value: string) => void; searchRequest: number
}) {
  const container = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const initial = useRef(initialValue)
  const changeHandler = useRef(onChange)
  useEffect(() => { changeHandler.current = onChange }, [onChange])
  useEffect(() => {
    if (!container.current) return
    const view = new EditorView({
      parent: container.current,
      doc: initial.current,
      extensions: [
        basicSetup, luau(), indentUnit.of('    '), autocompletion({ override: [completions] }), lintGutter(),
        linter((editor) => {
          const diagnostics: { from: number; to: number; severity: 'error'; message: string }[] = []
          syntaxTree(editor.state).iterate({ enter(node) {
            if (node.type.isError) diagnostics.push({ from: node.from, to: node.to, severity: 'error', message: 'Syntaxe incomplète ou incorrecte.' })
          } })
          return diagnostics
        }),
        EditorView.contentAttributes.of({ 'aria-label': 'Éditeur Luau' }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) changeHandler.current(update.state.doc.toString())
        }),
      ],
    })
    viewRef.current = view
    return () => { viewRef.current = null; view.destroy() }
  }, [])
  useEffect(() => {
    if (searchRequest && viewRef.current) openSearchPanel(viewRef.current)
  }, [searchRequest])
  return <div className="playground-editor" ref={container} />
}
