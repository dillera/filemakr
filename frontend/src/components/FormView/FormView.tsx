import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Eye, Save, Grid, Layers } from 'lucide-react'
import toast from 'react-hot-toast'
import { tablesApi } from '../../services/api'
import FormCanvas from './FormCanvas'
import ElementToolbar from './ElementToolbar'
import PropertyPanel from './PropertyPanel'
import FormPreview from './FormPreview'
import { FormElement } from '../../types'

const FormView = () => {
  const { tableName } = useParams<{ tableName: string }>()
  const [selectedElement, setSelectedElement] = useState<string | null>(null)
  const [isPreviewMode, setIsPreviewMode] = useState(false)
  const [showGrid, setShowGrid] = useState(true)
  const [gridSize, setGridSize] = useState(10)
  const [elements, setElements] = useState<FormElement[]>([])
  const queryClient = useQueryClient()

  const { data: tableData, isLoading } = useQuery({
    queryKey: ['table', tableName],
    queryFn: () => tableName ? tablesApi.getTable(tableName) : Promise.reject('No table name'),
    enabled: !!tableName,
  })

  const { data: formLayout } = useQuery({
    queryKey: ['formLayout', tableName],
    queryFn: () => tableName ? tablesApi.getFormLayout(tableName) : Promise.reject('No table name'),
    enabled: !!tableName,
  })

  // Load form layout elements when data changes
  useEffect(() => {
    if (formLayout?.elements) {
      setElements(formLayout.elements)
    }
  }, [formLayout])

  const saveLayoutMutation = useMutation({
    mutationFn: (formLayout: { elements: FormElement[] }) =>
      tableName ? tablesApi.saveFormLayout(tableName, formLayout) : Promise.reject('No table name'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['formLayout', tableName] })
      toast.success('Form layout saved successfully')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to save form layout')
    },
  })

  if (!tableName) return null

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!tableData) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <div className="text-red-600 mb-2">Table not found</div>
          <Link to="/" className="btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  const handleSaveLayout = () => {
    saveLayoutMutation.mutate({ elements })
  }

  const handleElementUpdate = (updatedElement: FormElement) => {
    setElements(prev => 
      prev.map(el => el.id === updatedElement.id ? updatedElement : el)
    )
  }

  const handleElementDelete = (elementId: string) => {
    setElements(prev => prev.filter(el => el.id !== elementId))
    if (selectedElement === elementId) {
      setSelectedElement(null)
    }
  }

  const columns = tableData.structure.columns || []

  if (isPreviewMode) {
    return (
      <FormPreview
        tableName={tableName}
        elements={elements}
        columns={columns}
        onExitPreview={() => setIsPreviewMode(false)}
      />
    )
  }

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link
              to={`/table-editor/${tableName}`}
              className="flex items-center text-gray-500 hover:text-primary-600"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Table
            </Link>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Form Designer - {tableName}
              </h1>
              <p className="text-sm text-gray-500">
                Design the layout for data entry forms
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowGrid(!showGrid)}
                className={`p-2 rounded-md transition-colors ${
                  showGrid 
                    ? 'bg-primary-100 text-primary-700' 
                    : 'text-gray-400 hover:text-gray-600'
                }`}
                title="Toggle Grid"
              >
                <Grid className="h-4 w-4" />
              </button>
              
              {showGrid && (
                <select
                  value={gridSize}
                  onChange={(e) => setGridSize(parseInt(e.target.value))}
                  className="text-xs border border-gray-300 rounded px-2 py-1"
                  title="Grid Size"
                >
                  <option value={5}>5px</option>
                  <option value={10}>10px</option>
                  <option value={20}>20px</option>
                  <option value={25}>25px</option>
                </select>
              )}
            </div>

            <button
              onClick={() => setIsPreviewMode(true)}
              className="btn-secondary flex items-center"
            >
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </button>

            <button
              onClick={handleSaveLayout}
              className="btn-primary flex items-center"
              disabled={saveLayoutMutation.isPending}
            >
              <Save className="h-4 w-4 mr-2" />
              {saveLayoutMutation.isPending ? 'Saving...' : 'Save Layout'}
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Toolbar */}
        <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-medium text-gray-900 flex items-center">
              <Layers className="h-4 w-4 mr-2" />
              Elements
            </h3>
          </div>
          <ElementToolbar 
            columns={columns}
            onAddElement={(element) => setElements(prev => [...prev, element])}
          />
        </div>

        {/* Main Canvas */}
        <div className="flex-1 flex flex-col">
          <FormCanvas
            elements={elements}
            selectedElement={selectedElement}
            showGrid={showGrid}
            gridSize={gridSize}
            onElementSelect={setSelectedElement}
            onElementUpdate={handleElementUpdate}
            onElementDelete={handleElementDelete}
            onElementsChange={setElements}
          />
        </div>

        {/* Right Sidebar - Properties */}
        {selectedElement && (
          <div className="w-80 bg-white border-l border-gray-200">
            <PropertyPanel
              element={elements.find(el => el.id === selectedElement)}
              columns={columns}
              onUpdate={handleElementUpdate}
              onDelete={() => handleElementDelete(selectedElement)}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default FormView