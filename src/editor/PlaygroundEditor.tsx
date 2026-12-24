import { useEffect, useRef } from 'react'
import { basicSetup, EditorView } from 'codemirror'
import './playground.css'

export function PlaygroundEditor({ initialValue, onChange }: { initialValue: string; onChange: (value: string) => void }) {
  const container = useRef<HTMLDivElement>(null)
  const changeHandler = useRef(onChange)
  useEffect(() => { changeHandler.current = onChange }, [onChange])
  useEffect(() => {
    if (!container.current) return
    const view = new EditorView({
      parent: container.current,
      doc: initialValue,
      extensions: [basicSetup, EditorView.contentAttributes.of({ 'aria-label': 'Éditeur Luau' }), EditorView.updateListener.of((update) => {
        if (update.docChanged) changeHandler.current(update.state.doc.toString())
      })],
    })
    return () => view.destroy()
  }, [initialValue])
  return <div className="playground-editor" ref={container} />
}
