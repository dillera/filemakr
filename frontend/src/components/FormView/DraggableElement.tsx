import { useDraggable } from '@dnd-kit/core'
import { Type, Square, Tag, Minus } from 'lucide-react'
import { FormElement } from '../../types'
import { clsx } from 'clsx'

interface DraggableElementProps {
  element: FormElement
  isSelected: boolean
  onSelect: () => void
  onUpdate: (element: FormElement) => void
  isDragOverlay?: boolean
}

const DraggableElement = ({ 
  element, 
  isSelected, 
  onSelect, 
  onUpdate,
  isDragOverlay = false 
}: DraggableElementProps) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: element.id,
  })

  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    left: element.position.x,
    top: element.position.y,
    width: element.size.width,
    height: element.size.height,
    fontSize: element.font.size === 'small' ? '12px' : 
              element.font.size === 'large' ? '16px' : '14px',
    fontFamily: element.font.family === 'serif' ? 'Georgia, serif' :
                element.font.family === 'mono' ? 'Monaco, monospace' : 
                'system-ui, sans-serif',
    zIndex: isDragging ? 1000 : isSelected ? 100 : 1,
  }

  const getElementIcon = () => {
    switch (element.type) {
      case 'label':
        return <Tag className="h-3 w-3" />
      case 'field':
        return <Square className="h-3 w-3" />
      case 'text':
        return <Type className="h-3 w-3" />
      case 'line':
        return <Minus className="h-3 w-3" />
      default:
        return null
    }
  }

  const renderElement = () => {
    switch (element.type) {
      case 'label':
        return (
          <div
            className={clsx(
              'flex items-center px-2 py-1 text-gray-700 bg-blue-50 border border-blue-200 rounded',
              isSelected && 'ring-2 ring-primary-500 ring-offset-2'
            )}
            style={{ fontSize: style.fontSize, fontFamily: style.fontFamily }}
          >
            {getElementIcon()}
            <span className="ml-1 truncate">{element.text}</span>
          </div>
        )

      case 'field':
        return (
          <div
            className={clsx(
              'border border-gray-300 rounded bg-white',
              isSelected && 'ring-2 ring-primary-500 ring-offset-2'
            )}
          >
            {element.columnRef === 'boolean' ? (
              <input
                type="checkbox"
                className="w-full h-full"
                disabled
                style={{ fontSize: style.fontSize, fontFamily: style.fontFamily }}
              />
            ) : (
              <input
                type="text"
                className="w-full h-full px-2 border-none bg-transparent focus:outline-none"
                placeholder={`${element.columnRef || 'field'}`}
                disabled
                style={{ fontSize: style.fontSize, fontFamily: style.fontFamily }}
              />
            )}
            {/* Field type indicator */}
            <div className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-1 rounded">
              {getElementIcon()}
            </div>
          </div>
        )

      case 'text':
        return (
          <div
            className={clsx(
              'flex items-center px-2 py-1 text-gray-900 bg-gray-50 border border-gray-200 rounded',
              isSelected && 'ring-2 ring-primary-500 ring-offset-2'
            )}
            style={{ fontSize: style.fontSize, fontFamily: style.fontFamily }}
          >
            {getElementIcon()}
            <span className="ml-1 truncate">{element.text}</span>
          </div>
        )

      case 'line':
        return (
          <div
            className={clsx(
              'bg-gray-400 rounded-sm flex items-center justify-center',
              isSelected && 'ring-2 ring-primary-500 ring-offset-2',
              element.size.height < 10 ? 'bg-gray-400' : 'border border-gray-400'
            )}
            style={{
              minHeight: '2px',
            }}
          >
            {element.size.height >= 10 && (
              <div className="text-gray-500 text-xs flex items-center">
                {getElementIcon()}
                <span className="ml-1">Line</span>
              </div>
            )}
          </div>
        )

      default:
        return (
          <div className={clsx(
            'border border-dashed border-gray-400 bg-gray-100 flex items-center justify-center text-gray-500 text-xs',
            isSelected && 'ring-2 ring-primary-500 ring-offset-2'
          )}>
            Unknown Element
          </div>
        )
    }
  }

  if (isDragOverlay) {
    return (
      <div className="absolute" style={style}>
        {renderElement()}
      </div>
    )
  }

  return (
    <div
      ref={setNodeRef}
      className={clsx(
        'absolute cursor-move select-none',
        isDragging && 'opacity-50'
      )}
      style={style}
      onClick={(e) => {
        e.stopPropagation()
        onSelect()
      }}
      {...listeners}
      {...attributes}
    >
      {renderElement()}
      
      {/* Selection indicators */}
      {isSelected && !isDragging && (
        <>
          {/* Corner handles for resizing - simplified for now */}
          <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-primary-500 border border-white rounded-sm cursor-se-resize" />
          
          {/* Element info tooltip */}
          <div className="absolute -top-8 left-0 bg-gray-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap z-10">
            {element.type} {element.columnRef && `(${element.columnRef})`}
          </div>
        </>
      )}
    </div>
  )
}

export default DraggableElement