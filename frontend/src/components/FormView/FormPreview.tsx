import { useState, useEffect } from 'react'
import { X, Edit } from 'lucide-react'
import { FormElement, Column, Record } from '../../types'

interface FormPreviewProps {
  tableName: string
  elements: FormElement[]
  columns: Column[]
  onExitPreview: () => void
}

const FormPreview = ({ tableName, elements, columns, onExitPreview }: FormPreviewProps) => {
  const [previewData, setPreviewData] = useState<Partial<Record>>({})

  // Initialize preview data with sample values
  useEffect(() => {
    const sampleData: Partial<Record> = {}
    columns.forEach(column => {
      switch (column.type) {
        case 'text':
          sampleData[column.name] = `Sample ${column.displayName}`
          break
        case 'integer':
          sampleData[column.name] = 42
          break
        case 'boolean':
          sampleData[column.name] = true
          break
      }
    })
    setPreviewData(sampleData)
  }, [columns])

  const handleFieldChange = (columnName: string, value: any) => {
    setPreviewData(prev => ({ ...prev, [columnName]: value }))
  }

  const renderPreviewElement = (element: FormElement) => {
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
          <div key={element.id} style={style} className="flex items-center text-gray-700 font-medium">
            {element.text}
          </div>
        )

      case 'field':
        if (!element.columnRef) {
          return (
            <div key={element.id} style={style} className="border border-gray-300 rounded bg-gray-100 flex items-center justify-center text-gray-500 text-xs">
              No Column
            </div>
          )
        }

        const column = columns.find(col => col.name === element.columnRef)
        const value = previewData[element.columnRef]

        if (column?.type === 'boolean') {
          return (
            <div key={element.id} style={style} className="flex items-center">
              <input
                type="checkbox"
                checked={value || false}
                onChange={(e) => handleFieldChange(element.columnRef!, e.target.checked)}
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
              value={value || 0}
              onChange={(e) => handleFieldChange(element.columnRef!, parseInt(e.target.value) || 0)}
              style={style}
              className="border border-gray-300 rounded px-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          )
        }

        return (
          <input
            key={element.id}
            type="text"
            value={value || ''}
            onChange={(e) => handleFieldChange(element.columnRef!, e.target.value)}
            style={style}
            className="border border-gray-300 rounded px-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            placeholder={column?.displayName || 'Field'}
          />
        )

      case 'text':
        return (
          <div key={element.id} style={style} className="flex items-center text-gray-900">
            {element.text}
          </div>
        )

      case 'line':
        return (
          <div
            key={element.id}
            style={style}
            className={`bg-gray-400 ${
              element.size.height < 10 ? 'rounded-sm' : 'border border-gray-400 rounded'
            }`}
          />
        )

      default:
        return null
    }
  }

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              Form Preview - {tableName}
            </h1>
            <p className="text-sm text-gray-500">
              Interactive preview of your form layout with sample data
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={onExitPreview}
              className="btn-secondary flex items-center"
            >
              <Edit className="h-4 w-4 mr-2" />
              Back to Designer
            </button>
          </div>
        </div>
      </div>

      {/* Preview Canvas */}
      <div className="flex-1 relative bg-white m-6 rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        {elements.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-gray-500">
              <div className="text-4xl mb-4">📝</div>
              <h3 className="text-lg font-medium mb-2">No elements to preview</h3>
              <p className="text-sm">Add some elements in the Form Designer first</p>
            </div>
          </div>
        ) : (
          <>
            {/* Form Elements */}
            <div className="relative w-full h-full">
              {elements.map(renderPreviewElement)}
            </div>

            {/* Preview Info */}
            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 text-sm text-gray-600 border border-gray-200 shadow-sm">
              <div className="flex items-center space-x-4">
                <span>{elements.length} elements</span>
                <span>Interactive Preview</span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Data Values Display */}
      {elements.some(el => el.type === 'field' && el.columnRef) && (
        <div className="bg-white border-t border-gray-200 px-6 py-4">
          <h3 className="text-sm font-medium text-gray-900 mb-3">Current Field Values:</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            {Object.entries(previewData).map(([key, value]) => (
              <div key={key} className="bg-gray-50 px-2 py-1 rounded">
                <span className="font-medium">{key}:</span> <span className="text-gray-600">{String(value)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default FormPreview