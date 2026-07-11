import { useCallback, useRef, useState } from 'react'
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  useReactFlow,
  type ReactFlowInstance,
  type NodeMouseHandler,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { FlowNode } from './nodes/FlowNode'
import { CanvasContextMenu, type MenuState } from './CanvasContextMenu'
import { Particles } from '@/components/common/Particles'
import { useEditorStore } from '@/store/useEditorStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { CATEGORIES } from '@/data/categories'
import type { FlowNode as FlowNodeType } from '@/types'

const nodeTypes = { ftNode: FlowNode }

export function EditorCanvas() {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [rfInstance, setRfInstance] = useState<ReactFlowInstance | null>(null)
  const [menu, setMenu] = useState<MenuState | null>(null)
  const { screenToFlowPosition } = useReactFlow()

  const nodes = useEditorStore((s) => s.nodes)
  const edges = useEditorStore((s) => s.edges)
  const onNodesChange = useEditorStore((s) => s.onNodesChange)
  const onEdgesChange = useEditorStore((s) => s.onEdgesChange)
  const onConnect = useEditorStore((s) => s.onConnect)
  const addNode = useEditorStore((s) => s.addNode)
  const pushHistory = useEditorStore((s) => s.pushHistory)
  const setViewport = useEditorStore((s) => s.setViewport)

  const snapToGrid = useSettingsStore((s) => s.settings.snapToGrid)
  const showMinimap = useSettingsStore((s) => s.settings.showMinimap)

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()
      const type = event.dataTransfer.getData('application/flowtist')
      if (!type) return
      const position = screenToFlowPosition({ x: event.clientX, y: event.clientY })
      addNode(type, position)
    },
    [screenToFlowPosition, addNode],
  )

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const openPaneMenu = useCallback((event: React.MouseEvent) => {
    event.preventDefault()
    const rect = wrapperRef.current!.getBoundingClientRect()
    setMenu({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      flow: screenToFlowPosition({ x: event.clientX, y: event.clientY }),
      nodeId: null,
    })
  }, [screenToFlowPosition])

  const openNodeMenu: NodeMouseHandler = useCallback((event, node) => {
    event.preventDefault()
    const rect = wrapperRef.current!.getBoundingClientRect()
    setMenu({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      flow: screenToFlowPosition({ x: event.clientX, y: event.clientY }),
      nodeId: node.id,
    })
  }, [screenToFlowPosition])

  return (
    <div ref={wrapperRef} className="relative h-full w-full" onContextMenu={(e) => e.preventDefault()}>
      <Particles density={0.00004} interactive />
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={setRfInstance}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onNodeDragStart={() => pushHistory()}
        onMoveEnd={(_, vp) => setViewport(vp)}
        onPaneContextMenu={openPaneMenu}
        onNodeContextMenu={openNodeMenu}
        onPaneClick={() => setMenu(null)}
        snapToGrid={snapToGrid}
        snapGrid={[16, 16]}
        defaultViewport={useEditorStore.getState().viewport}
        minZoom={0.2}
        maxZoom={2.5}
        selectionOnDrag
        panOnScroll
        deleteKeyCode={null}
        multiSelectionKeyCode={['Meta', 'Shift']}
        proOptions={{ hideAttribution: true }}
        fitView
        fitViewOptions={{ padding: 0.3, maxZoom: 1.2 }}
      >
        <Background variant={BackgroundVariant.Dots} gap={16} size={1.4} color="hsl(var(--canvas-dot))" />
        <Controls className="!bottom-4 !left-4" showInteractive={false} />
        {showMinimap && (
          <MiniMap
            pannable
            zoomable
            className="!bottom-4 !right-4 !bg-background/70 !backdrop-blur-md"
            maskColor="hsl(var(--foreground) / 0.06)"
            nodeColor={(n) => {
              const data = (n as FlowNodeType).data
              return CATEGORIES[data?.colorTag ?? 'logic']?.strip ?? '#94a3b8'
            }}
          />
        )}
      </ReactFlow>

      {menu && (
        <CanvasContextMenu
          menu={menu}
          onClose={() => setMenu(null)}
          onFitView={() => rfInstance?.fitView({ padding: 0.3, duration: 400 })}
        />
      )}
    </div>
  )
}
