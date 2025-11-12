import { FormElement, Record, Column } from '../../types'

interface FormRendererProps {
  elements: FormElement[]
  columns: Column[]
  record: Record | null
  isEditing: boolean
  editData: Partial<Record>
  onFieldChange: (columnName: string, value: any) => void
}

const FormRenderer = ({
  elements,
  columns,
  record,
  isEditing,
  editData,
  onFieldChange
}: FormRendererProps) => {
  const getFieldValue = (columnName: string) => {
    if (isEditing) {
      return editData[columnName] !== undefined ? editData[columnName] : record?.[columnName]
    }
    return record?.[columnName]
  }

  const renderFormElement = (element: FormElement) => {
    const style = {
      position: 'absolute' as const,
      left: element.position.x,
      top: element.position.y,
      width: element.size.width,
      height: element.size.height,
      fontSize: element.font.size === 'small' ? '12px' : 
                element.font.size === 'large' ? '16px' : '14px',
      fontFamily: element.font.family === 'serif' ? 'Georgia, serif' :
                  element.font.family === 'mono' ? 'Monaco, monospace' : 
                  'system-ui, sans-serif',
    }

    switch (element.type) {
      case 'label':
        return (
          <div key={element.id} style={style} className="flex items-center text-gray-700 font-medium pointer-events-none">
            {element.text}
          </div>
        )

      case 'field':
        if (!element.columnRef) {
          return (
            <div key={element.id} style={style} className="border border-gray-300 rounded bg-gray-100 flex items-center justify-center text-gray-500 text-xs pointer-events-none">
              No Column
            </div>
          )
        }

        const column = columns.find(col => col.name === element.columnRef)
        const fieldValue = getFieldValue(element.columnRef)

        if (!isEditing) {
          // Display mode
          if (column?.type === 'boolean') {
            return (
              <div key={element.id} style={style} className="flex items-center pointer-events-none">
                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                  fieldValue ? 'bg-primary-500 border-primary-500 text-white' : 'border-gray-300'
                }`}>
                  {fieldValue && <span className="text-xs">✓</span>}
                </div>
              </div>
            )
          }

          return (
            <div
              key={element.id}
              style={style}
              className="bg-gray-50 border border-gray-200 rounded px-2 flex items-center text-gray-900 pointer-events-none overflow-hidden"
            >
              <span className="truncate">{fieldValue || '-'}</span>
            </div>
          )
        }

        // Edit mode
        if (column?.type === 'boolean') {
          return (
            <div key={element.id} style={style} className="flex items-center">
              <input
                type="checkbox"
                checked={fieldValue || false}
                onChange={(e) => onFieldChange(element.columnRef!, e.target.checked)}
                className="h-4 w-4 text-primary-600 rounded border-gray-300 focus:ring-2 focus:ring-primary-500"
              />
            </div>
          )
        }

        if (column?.type === 'integer') {
          return (
            <input
              key={element.id}
              type="number"
              value={fieldValue || 0}
              onChange={(e) => onFieldChange(element.columnRef!, parseInt(e.target.value) || 0)}
              style={style}
              className="border border-gray-300 rounded px-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          )
        }

        return (
          <input
            key={element.id}
            type="text"
            value={fieldValue || ''}
            onChange={(e) => onFieldChange(element.columnRef!, e.target.value)}
            style={style}
            className="border border-gray-300 rounded px-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            placeholder={column?.displayName || 'Field'}
          />
        )

      case 'text':
        return (
          <div key={element.id} style={style} className="flex items-center text-gray-900 pointer-events-none">
            {element.text}
          </div>
        )

      case 'line':
        return (
          <div
            key={element.id}
            style={style}
            className={`bg-gray-400 pointer-events-none ${
              element.size.height < 10 ? 'rounded-sm' : 'border border-gray-400 rounded'
            }`}
          />
        )

      default:
        return null
    }
  }

  if (elements.length === 0) {
    return null
  }

  // Calculate the bounding box for the form
  const maxX = Math.max(...elements.map(el => el.position.x + el.size.width))
  const maxY = Math.max(...elements.map(el => el.position.y + el.size.height))

  return (
    <div 
      className="relative bg-white border border-gray-200 rounded-lg mx-auto" 
      style={{ 
        width: Math.max(600, maxX + 50), 
        height: Math.max(400, maxY + 50),
        minHeight: '400px'
      }}
    >
      {elements.map(renderFormElement)}
      
      {/* Form info overlay */}
      <div className="absolute top-2 right-2 bg-gray-100/80 backdrop-blur-sm rounded px-2 py-1 text-xs text-gray-600 pointer-events-none">
        Custom Form Layout
      </div>
    </div>
  )
}

export default FormRenderer