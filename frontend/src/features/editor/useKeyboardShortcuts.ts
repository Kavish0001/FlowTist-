import { useEffect } from 'react'
import { useReactFlow } from 'reactflow'
import { useEditorStore } from '@/store/useEditorStore'

/** Wires global editor keyboard shortcuts. Ignores events originating from
 *  text inputs so typing in fields never triggers canvas commands. */
export function useKeyboardShortcuts(openPalette: () => void) {
  const rf = useReactFlow()

  useEffect(() => {
    const isTyping = (el: EventTarget | null) => {
      const node = el as HTMLElement | null
      if (!node) return false
      const tag = node.tagName
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || node.isContentEditable
    }

    const onKey = (e: KeyboardEvent) => {
      const s = useEditorStore.getState()
      const mod = e.metaKey || e.ctrlKey

      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        openPalette()
        return
      }

      if (isTyping(e.target)) return

      if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault()
        s.undo()
      } else if (mod && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) {
        e.preventDefault()
        s.redo()
      } else if (mod && e.key.toLowerCase() === 'c') {
        s.copySelection()
      } else if (mod && e.key.toLowerCase() === 'v') {
        s.paste()
      } else if (mod && e.key.toLowerCase() === 'd') {
        e.preventDefault()
        if (s.selectedNodeIds.length === 1) s.duplicateNode(s.selectedNodeIds[0])
      } else if (mod && e.key.toLowerCase() === 'a') {
        e.preventDefault()
        s.setSelected(s.nodes.map((n) => n.id))
        useEditorStore.setState({ nodes: s.nodes.map((n) => ({ ...n, selected: true })) })
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        s.deleteSelected()
      } else if (e.shiftKey && e.key === '1') {
        rf.fitView({ padding: 0.3, duration: 400 })
      } else if (e.shiftKey && e.key === '2') {
        rf.setViewport({ x: 0, y: 0, zoom: 1 }, { duration: 400 })
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openPalette, rf])
}
