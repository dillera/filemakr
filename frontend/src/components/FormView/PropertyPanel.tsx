import { useState, useEffect } from 'react'
import { Trash2, Settings, Type } from 'lucide-react'
import { FormElement, Column } from '../../types'

interface PropertyPanelProps {
  element: FormElement | undefined
  columns: Column[]
  onUpdate: (element: FormElement) => void
  onDelete: () => void
}

const PropertyPanel = ({ element, columns, onUpdate, onDelete }: PropertyPanelProps) => {
  const [localElement, setLocalElement] = useState<FormElement | undefined>(element)

  useEffect(() => {
    setLocalElement(element)
  }, [element])

  if (!element || !localElement) {
    return (
      <div className="p-6 text-center text-gray-500">
        <Settings className="h-8 w-8 mx-auto mb-3 text-gray-400" />
        <p>Select an element to edit its properties</p>
      </div>
    )
  }

  const handleUpdate = (updates: Partial<FormElement>) => {
    const updatedElement = { ...localElement, ...updates }
    setLocalElement(updatedElement)
    onUpdate(updatedElement)
  }

  const handlePositionChange = (axis: 'x' | 'y', value: string) => {
    const numValue = parseInt(value) || 0
    handleUpdate({
      position: {
        ...localElement.position,
        [axis]: Math.max(0, numValue)
      }
    })
  }

  const handleSizeChange = (dimension: 'width' | 'height', value: string) => {
    const numValue = parseInt(value) || 1
    handleUpdate({
      size: {
        ...localElement.size,
        [dimension]: Math.max(1, numValue)
      }
    })
  }

  const getElementTypeIcon = () => {
    switch (element.type) {
      case 'label':
        return '🏷️'
      case 'field':
        return '📝'
      case 'text':
        return '✏️'
      case 'line':
        return '➖'
      default:
        return '❓'
    }
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-lg">{getElementTypeIcon()}</span>
            <div>
              <h3 className="font-medium text-gray-900 capitalize">
                {element.type} Properties
              </h3>
              {element.columnRef && (
                <p className="text-xs text-gray-500">Column: {element.columnRef}</p>
              )}
            </div>
          </div>
          <button
            onClick={onDelete}
            className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
            title="Delete Element"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Properties */}
      <div className="flex-1 p-4 space-y-6 overflow-y-auto">
        {/* Text Content */}
        {(element.type === 'label' || element.type === 'text') && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Type className="h-4 w-4 inline mr-1" />
              Text Content
            </label>
            <input
              type="text"
              value={localElement.text}
              onChange={(e) => handleUpdate({ text: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              placeholder="Enter text..."
            />
          </div>
        )}

        {/* Column Reference */}
        {element.type === 'field' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Linked Column
            </label>
            <select
              value={localElement.columnRef || ''}
              onChange={(e) => handleUpdate({ columnRef: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">Select column...</option>
              {columns.map((column) => (
                <option key={column.name} value={column.name}>
                  {column.displayName} ({column.type})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Position */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Position</label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">X (Left)</label>
              <input
                type="number"
                value={localElement.position.x}
                onChange={(e) => handlePositionChange('x', e.target.value)}
                className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500"
                min="0"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Y (Top)</label>
              <input
                type="number"
                value={localElement.position.y}
                onChange={(e) => handlePositionChange('y', e.target.value)}
                className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500"
                min="0"
              />
            </div>
          </div>
        </div>

        {/* Size */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Size</label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Width</label>
              <input
                type="number"
                value={localElement.size.width}
                onChange={(e) => handleSizeChange('width', e.target.value)}
                className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500"
                min="1"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Height</label>
              <input
                type="number"
                value={localElement.size.height}
                onChange={(e) => handleSizeChange('height', e.target.value)}
                className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500"
                min="1"
              />
            </div>
          </div>
        </div>

        {/* Font Properties */}
        {element.type !== 'line' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Typography</label>
            
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Font Size</label>
                <select
                  value={localElement.font.size}
                  onChange={(e) => handleUpdate({ 
                    font: { 
                      ...localElement.font, 
                      size: e.target.value as 'small' | 'medium' | 'large' 
                    } 
                  })}
                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500"
                >
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">Font Family</label>
                <select
                  value={localElement.font.family}
                  onChange={(e) => handleUpdate({ 
                    font: { 
                      ...localElement.font, 
                      family: e.target.value as 'sans' | 'serif' | 'mono' 
                    } 
                  })}
                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500"
                >
                  <option value="sans">Sans Serif</option>
                  <option value="serif">Serif</option>
                  <option value="mono">Monospace</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Element-specific properties */}
        {element.type === 'line' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Line Style</label>
            <div className="text-sm text-gray-600">
              <p className="mb-2">• Height &lt; 10px: Solid line</p>
              <p>• Height ≥ 10px: Bordered container</p>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="border-t border-gray-200 pt-4">
          <label className="block text-sm font-medium text-gray-700 mb-3">Quick Actions</label>
          <div className="space-y-2">
            <button
              onClick={() => handleUpdate({ 
                position: { x: 0, y: localElement.position.y } 
              })}
              className="w-full px-3 py-2 text-sm text-left bg-gray-50 hover:bg-gray-100 rounded border"
            >
              Align to Left Edge
            </button>
            
            <button
              onClick={() => {
                const centerX = Math.max(0, (800 - localElement.size.width) / 2)
                handleUpdate({ position: { ...localElement.position, x: centerX } })
              }}
              className="w-full px-3 py-2 text-sm text-left bg-gray-50 hover:bg-gray-100 rounded border"
            >
              Center Horizontally
            </button>

            <button
              onClick={() => handleUpdate({ 
                position: { ...localElement.position, y: 0 } 
              })}
              className="w-full px-3 py-2 text-sm text-left bg-gray-50 hover:bg-gray-100 rounded border"
            >
              Align to Top Edge
            </button>

            <button
              onClick={() => {
                const snapToGrid = (value: number, gridSize = 10) => Math.round(value / gridSize) * gridSize
                handleUpdate({ 
                  position: { 
                    x: snapToGrid(localElement.position.x),
                    y: snapToGrid(localElement.position.y)
                  } 
                })
              }}
              className="w-full px-3 py-2 text-sm text-left bg-primary-50 hover:bg-primary-100 rounded border border-primary-200 text-primary-700"
            >
              Snap to Grid
            </button>

            {element.type === 'field' && element.columnRef && (
              <button
                onClick={() => {
                  const column = columns.find(col => col.name === element.columnRef)
                  if (column) {
                    handleUpdate({ 
                      size: { 
                        width: column.type === 'boolean' ? 20 : 200,
                        height: column.type === 'boolean' ? 20 : 32
                      }
                    })
                  }
                }}
                className="w-full px-3 py-2 text-sm text-left bg-blue-50 hover:bg-blue-100 rounded border border-blue-200 text-blue-700"
              >
                Auto-size for Data Type
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default PropertyPanel