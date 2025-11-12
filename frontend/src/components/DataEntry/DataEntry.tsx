import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Plus, Edit, Trash2, ChevronLeft, ChevronRight, SkipBack, SkipForward, Layout } from 'lucide-react'
import toast from 'react-hot-toast'
import { tablesApi, recordsApi } from '../../services/api'
import { Record } from '../../types'
import FormRenderer from './FormRenderer'

const DataEntry = () => {
  const { tableName } = useParams<{ tableName: string }>()
  const [currentRecordIndex, setCurrentRecordIndex] = useState(0)
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState<Partial<Record>>({})
  const queryClient = useQueryClient()

  const { data: tableData } = useQuery({
    queryKey: ['table', tableName],
    queryFn: () => tableName ? tablesApi.getTable(tableName) : Promise.reject('No table name'),
    enabled: !!tableName,
  })

  const { data: recordsData, isLoading } = useQuery({
    queryKey: ['records', tableName],
    queryFn: () => tableName ? recordsApi.getAllRecords(tableName) : Promise.reject('No table name'),
    enabled: !!tableName,
  })

  const { data: formLayout } = useQuery({
    queryKey: ['formLayout', tableName],
    queryFn: () => tableName ? tablesApi.getFormLayout(tableName) : Promise.reject('No table name'),
    enabled: !!tableName,
  })

  const createRecordMutation = useMutation({
    mutationFn: (recordData: Partial<Record>) => 
      tableName ? recordsApi.createRecord(tableName, recordData) : Promise.reject('No table name'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['records', tableName] })
      queryClient.invalidateQueries({ queryKey: ['tables'] }) // Refresh dashboard record counts
      toast.success('Record created successfully')
      setIsEditing(false)
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create record')
    },
  })

  const updateRecordMutation = useMutation({
    mutationFn: ({ recordId, recordData }: { recordId: number; recordData: Partial<Record> }) =>
      tableName ? recordsApi.updateRecord(tableName, recordId, recordData) : Promise.reject('No table name'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['records', tableName] })
      queryClient.invalidateQueries({ queryKey: ['tables'] }) // Refresh dashboard record counts
      toast.success('Record updated successfully')
      setIsEditing(false)
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update record')
    },
  })

  const deleteRecordMutation = useMutation({
    mutationFn: (recordId: number) =>
      tableName ? recordsApi.deleteRecord(tableName, recordId) : Promise.reject('No table name'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['records', tableName] })
      queryClient.invalidateQueries({ queryKey: ['tables'] }) // Refresh dashboard record counts
      toast.success('Record deleted successfully')
      if (currentRecordIndex > 0) {
        setCurrentRecordIndex(currentRecordIndex - 1)
      }
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete record')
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

  const records = recordsData?.records || []
  const currentRecord = records[currentRecordIndex]
  const columns = tableData?.structure.columns || []
  const hasFormLayout = formLayout?.elements && formLayout.elements.length > 0

  const handleFieldChange = (columnName: string, value: any) => {
    setEditData(prev => ({ ...prev, [columnName]: value }))
  }

  const handleEdit = () => {
    if (currentRecord) {
      setEditData(currentRecord)
      setIsEditing(true)
    }
  }

  const handleSave = () => {
    if (currentRecord && editData.id) {
      updateRecordMutation.mutate({
        recordId: editData.id,
        recordData: editData,
      })
    } else {
      createRecordMutation.mutate(editData)
    }
  }

  const handleDelete = () => {
    if (currentRecord && window.confirm('Are you sure you want to delete this record?')) {
      deleteRecordMutation.mutate(currentRecord.id)
    }
  }

  const handleNewRecord = () => {
    const newRecord: Partial<Record> = {}
    columns.forEach(col => {
      if (col.type === 'boolean') {
        newRecord[col.name] = false
      } else if (col.type === 'integer') {
        newRecord[col.name] = 0
      } else {
        newRecord[col.name] = ''
      }
    })
    setEditData(newRecord)
    setIsEditing(true)
  }

  const navigate = (direction: 'first' | 'prev' | 'next' | 'last') => {
    if (records.length === 0) return

    switch (direction) {
      case 'first':
        setCurrentRecordIndex(0)
        break
      case 'prev':
        setCurrentRecordIndex(Math.max(0, currentRecordIndex - 1))
        break
      case 'next':
        setCurrentRecordIndex(Math.min(records.length - 1, currentRecordIndex + 1))
        break
      case 'last':
        setCurrentRecordIndex(records.length - 1)
        break
    }
    setIsEditing(false)
  }

  const renderField = (column: any, value: any, isEditable: boolean) => {
    const fieldValue = isEditable ? (editData[column.name] ?? value) : value

    if (!isEditable) {
      if (column.type === 'boolean') {
        return <span className={`px-2 py-1 rounded text-sm ${fieldValue ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
          {fieldValue ? 'Yes' : 'No'}
        </span>
      }
      return <span className="text-gray-900">{fieldValue || '-'}</span>
    }

    switch (column.type) {
      case 'boolean':
        return (
          <input
            type="checkbox"
            checked={fieldValue || false}
            onChange={(e) => setEditData({ ...editData, [column.name]: e.target.checked })}
            className="h-4 w-4 text-primary-600 rounded border-gray-300"
          />
        )
      case 'integer':
        return (
          <input
            type="number"
            value={fieldValue || 0}
            onChange={(e) => setEditData({ ...editData, [column.name]: parseInt(e.target.value) || 0 })}
            className="input w-full"
          />
        )
      default:
        return (
          <input
            type="text"
            value={fieldValue || ''}
            onChange={(e) => setEditData({ ...editData, [column.name]: e.target.value })}
            className="input w-full"
          />
        )
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-4">
          <Link to="/" className="hover:text-primary-600 flex items-center">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Dashboard
          </Link>
          <span>/</span>
          <span className="text-gray-900">Data Entry - {tableName}</span>
        </nav>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{tableName} Records</h1>
            <p className="text-gray-600">
              {records.length === 0 ? 'No records yet' : `Record ${currentRecordIndex + 1} of ${records.length}`}
            </p>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={handleNewRecord}
              className="btn-primary flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Record
            </button>
            <Link
              to={`/table-editor/${tableName}`}
              className="btn-secondary"
            >
              Edit Structure
            </Link>
          </div>
        </div>
      </div>

      {records.length > 0 && (
        <div className="mb-6 flex items-center justify-between">
          <div className="flex space-x-1">
            <button
              onClick={() => navigate('first')}
              disabled={currentRecordIndex === 0}
              className="p-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              onClick={() => navigate('prev')}
              disabled={currentRecordIndex === 0}
              className="p-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => navigate('next')}
              disabled={currentRecordIndex >= records.length - 1}
              className="p-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => navigate('last')}
              disabled={currentRecordIndex >= records.length - 1}
              className="p-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>

          {currentRecord && (
            <div className="flex space-x-2">
              <button
                onClick={handleEdit}
                className="btn-secondary flex items-center"
                disabled={isEditing}
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </button>
              <button
                onClick={handleDelete}
                className="btn-danger"
                disabled={isEditing}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      <div className="card">
        {columns.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-600">No columns defined for this table.</p>
            <Link
              to={`/table-editor/${tableName}`}
              className="btn-primary mt-4 inline-block"
            >
              Add Columns
            </Link>
          </div>
        ) : hasFormLayout ? (
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center text-sm text-gray-600">
                <Layout className="h-4 w-4 mr-2" />
                Using custom form layout
              </div>
              <Link
                to={`/form-designer/${tableName}`}
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                Edit Layout
              </Link>
            </div>

            <div className="flex justify-center overflow-auto">
              <FormRenderer
                elements={formLayout!.elements}
                columns={columns}
                record={currentRecord}
                isEditing={isEditing}
                editData={editData}
                onFieldChange={handleFieldChange}
              />
            </div>

            {isEditing && (
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setIsEditing(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="btn-primary"
                  disabled={createRecordMutation.isPending || updateRecordMutation.isPending}
                >
                  {createRecordMutation.isPending || updateRecordMutation.isPending
                    ? 'Saving...'
                    : 'Save'
                  }
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm text-gray-600">
                Using default layout
              </div>
              <Link
                to={`/form-designer/${tableName}`}
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center"
              >
                <Layout className="h-4 w-4 mr-1" />
                Design Custom Layout
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {columns.map((column) => (
                <div key={column.name}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {column.displayName}
                    {column.required && <span className="text-red-500 ml-1">*</span>}
                  </label>
                  {renderField(
                    column,
                    currentRecord?.[column.name],
                    isEditing
                  )}
                </div>
              ))}
            </div>

            {isEditing && (
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setIsEditing(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="btn-primary"
                  disabled={createRecordMutation.isPending || updateRecordMutation.isPending}
                >
                  {createRecordMutation.isPending || updateRecordMutation.isPending
                    ? 'Saving...'
                    : 'Save'
                  }
                </button>
              </div>
            )}

            {records.length === 0 && !isEditing && (
              <div className="text-center py-8">
                <p className="text-gray-600 mb-4">No records in this table yet.</p>
                <button
                  onClick={handleNewRecord}
                  className="btn-primary"
                >
                  Create First Record
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default DataEntry