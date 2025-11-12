import { useState } from 'react'
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, MouseSensor, useSensor, useSensors, TouchSensor } from '@dnd-kit/core'
import { FormElement } from '../../types'
import DraggableElement from './DraggableElement'

interface FormCanvasProps {
  elements: FormElement[]
  selectedElement: string | null
  showGrid: boolean
  gridSize?: number
  onElementSelect: (id: string | null) => void
  onElementUpdate: (element: FormElement) => void
  onElementDelete: (id: string) => void
  onElementsChange: (elements: FormElement[]) => void
}

const FormCanvas = ({
  elements,
  selectedElement,
  showGrid,
  gridSize = 10,
  onElementSelect,
  onElementUpdate,
  onElementDelete,
  onElementsChange
}: FormCanvasProps) => {
  const [activeId, setActiveId] = useState<string | null>(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250,
        tolerance: 5,
      },
    })
  )

  const snapToGrid = (value: number, currentGridSize: number = gridSize): number => {
    return Math.round(value / currentGridSize) * currentGridSize
  }

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    setActiveId(active.id as string)
    
    const element = elements.find(el => el.id === active.id)
    if (element) {
      onElementSelect(element.id)
    }
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, delta } = event
    setActiveId(null)

    const element = elements.find(el => el.id === active.id)
    if (!element) return

    const newX = showGrid 
      ? snapToGrid(element.position.x + delta.x)
      : element.position.x + delta.x
    
    const newY = showGrid
      ? snapToGrid(element.position.y + delta.y)
      : element.position.y + delta.y

    const updatedElement: FormElement = {
      ...element,
      position: {
        x: Math.max(0, newX),
        y: Math.max(0, newY)
      }
    }

    onElementUpdate(updatedElement)
  }

  const handleCanvasClick = (event: React.MouseEvent) => {
    if (event.target === event.currentTarget) {
      onElementSelect(null)
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (selectedElement && (event.key === 'Delete' || event.key === 'Backspace')) {
      onElementDelete(selectedElement)
      event.preventDefault()
    }
  }

  const activeElement = elements.find(el => el.id === activeId)

  return (
    <div className="flex-1 relative overflow-hidden">
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div
          className={`w-full h-full relative cursor-default ${
            showGrid ? 'bg-grid-pattern' : 'bg-white'
          }`}
          onClick={handleCanvasClick}
          onKeyDown={handleKeyDown}
          tabIndex={0}
          style={{
            backgroundImage: showGrid
              ? 'radial-gradient(circle, #e5e7eb 1px, transparent 1px)'
              : undefined,
            backgroundSize: showGrid ? `${gridSize}px ${gridSize}px` : undefined,
          }}
        >
          {/* Canvas Info */}
          <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 text-sm text-gray-600 border border-gray-200 shadow-sm">
            <div className="flex items-center space-x-4">
              <span>{elements.length} elements</span>
              {selectedElement && (
                <span className="text-primary-600">
                  Selected: {elements.find(el => el.id === selectedElement)?.type}
                </span>
              )}
              {showGrid && <span>Grid: {gridSize}px</span>}
            </div>
          </div>

          {/* Render Elements */}
          {elements.map((element) => (
            <DraggableElement
              key={element.id}
              element={element}
              isSelected={selectedElement === element.id}
              onSelect={() => onElementSelect(element.id)}
              onUpdate={onElementUpdate}
            />
          ))}

          {/* Drag Overlay */}
          <DragOverlay>
            {activeElement ? (
              <div
                className="opacity-50 transform rotate-2 shadow-lg"
                style={{
                  width: activeElement.size.width,
                  height: activeElement.size.height,
                }}
              >
                <DraggableElement
                  element={activeElement}
                  isSelected={false}
                  onSelect={() => {}}
                  onUpdate={() => {}}
                  isDragOverlay={true}
                />
              </div>
            ) : null}
          </DragOverlay>

          {/* Empty State */}
          {elements.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <div className="text-4xl mb-4">🎨</div>
                <h3 className="text-lg font-medium mb-2">Start designing your form</h3>
                <p className="text-sm">
                  Drag elements from the toolbar on the left to begin creating your form layout
                </p>
                <div className="mt-4 text-xs text-gray-400">
                  <p>Pro tip: Click "Create All Fields" to quickly add all table columns</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </DndContext>
    </div>
  )
}

export default FormCanvas