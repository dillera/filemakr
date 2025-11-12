import { Type, Square, Minus, Tag } from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'
import { FormElement, Column } from '../../types'

interface ElementToolbarProps {
  columns: Column[]
  onAddElement: (element: FormElement) => void
}

const ElementToolbar = ({ columns, onAddElement }: ElementToolbarProps) => {
  const createLabel = (column: Column) => {
    const element: FormElement = {
      id: uuidv4(),
      type: 'label',
      columnRef: column.name,
      position: { x: 50, y: 50 },
      size: { width: 120, height: 24 },
      font: { size: 'medium', family: 'sans' },
      text: column.displayName
    }
    onAddElement(element)
  }

  const createField = (column: Column) => {
    const element: FormElement = {
      id: uuidv4(),
      type: 'field',
      columnRef: column.name,
      position: { x: 180, y: 50 },
      size: { 
        width: column.type === 'boolean' ? 20 : 200, 
        height: column.type === 'boolean' ? 20 : 32 
      },
      font: { size: 'medium', family: 'sans' },
      text: ''
    }
    onAddElement(element)
  }

  const createTextElement = () => {
    const element: FormElement = {
      id: uuidv4(),
      type: 'text',
      position: { x: 50, y: 50 },
      size: { width: 150, height: 24 },
      font: { size: 'medium', family: 'sans' },
      text: 'Text Element'
    }
    onAddElement(element)
  }

  const createLine = () => {
    const element: FormElement = {
      id: uuidv4(),
      type: 'line',
      position: { x: 50, y: 50 },
      size: { width: 200, height: 2 },
      font: { size: 'medium', family: 'sans' },
      text: ''
    }
    onAddElement(element)
  }

  return (
    <div className="flex-1 p-4 space-y-6 overflow-y-auto">
      {/* Basic Elements */}
      <div>
        <h4 className="text-sm font-medium text-gray-900 mb-3">Basic Elements</h4>
        <div className="space-y-2">
          <button
            onClick={createTextElement}
            className="w-full flex items-center px-3 py-2 text-left text-sm bg-gray-50 hover:bg-gray-100 rounded-md transition-colors"
          >
            <Type className="h-4 w-4 mr-2 text-gray-500" />
            Text Element
          </button>

          <button
            onClick={createLine}
            className="w-full flex items-center px-3 py-2 text-left text-sm bg-gray-50 hover:bg-gray-100 rounded-md transition-colors"
          >
            <Minus className="h-4 w-4 mr-2 text-gray-500" />
            Line/Divider
          </button>
        </div>
      </div>

      {/* Column-based Elements */}
      <div>
        <h4 className="text-sm font-medium text-gray-900 mb-3">Table Columns</h4>
        {columns.length === 0 ? (
          <p className="text-sm text-gray-500">
            No columns defined. Add columns in the Table Editor first.
          </p>
        ) : (
          <div className="space-y-3">
            {columns.map((column) => (
              <div key={column.name} className="border border-gray-200 rounded-md p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-900">
                    {column.displayName}
                  </span>
                  <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">
                    {column.type}
                  </span>
                </div>
                
                <div className="flex space-x-1">
                  <button
                    onClick={() => createLabel(column)}
                    className="flex-1 flex items-center justify-center px-2 py-1 text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 rounded transition-colors"
                    title={`Create label for ${column.displayName}`}
                  >
                    <Tag className="h-3 w-3 mr-1" />
                    Label
                  </button>
                  
                  <button
                    onClick={() => createField(column)}
                    className="flex-1 flex items-center justify-center px-2 py-1 text-xs bg-green-50 text-green-700 hover:bg-green-100 rounded transition-colors"
                    title={`Create input field for ${column.displayName}`}
                  >
                    <Square className="h-3 w-3 mr-1" />
                    Field
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      {columns.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-900 mb-3">Quick Actions</h4>
          <button
            onClick={() => {
              columns.forEach((column, index) => {
                const labelElement: FormElement = {
                  id: uuidv4(),
                  type: 'label',
                  columnRef: column.name,
                  position: { x: 50, y: 50 + (index * 60) },
                  size: { width: 120, height: 24 },
                  font: { size: 'medium', family: 'sans' },
                  text: column.displayName
                }
                
                const fieldElement: FormElement = {
                  id: uuidv4(),
                  type: 'field',
                  columnRef: column.name,
                  position: { x: 180, y: 50 + (index * 60) },
                  size: { 
                    width: column.type === 'boolean' ? 20 : 200, 
                    height: column.type === 'boolean' ? 20 : 32 
                  },
                  font: { size: 'medium', family: 'sans' },
                  text: ''
                }
                
                onAddElement(labelElement)
                setTimeout(() => onAddElement(fieldElement), 10)
              })
            }}
            className="w-full px-3 py-2 text-sm bg-primary-50 text-primary-700 hover:bg-primary-100 rounded-md transition-colors"
          >
            Create All Fields
          </button>
        </div>
      )}

      {/* Tips */}
      <div className="border-t border-gray-200 pt-4">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Tips</h4>
        <ul className="text-xs text-gray-600 space-y-1">
          <li>• Drag elements to reposition them</li>
          <li>• Click an element to select and edit properties</li>
          <li>• Use the grid to align elements precisely</li>
          <li>• Preview your form before saving</li>
        </ul>
      </div>
    </div>
  )
}

export default ElementToolbar