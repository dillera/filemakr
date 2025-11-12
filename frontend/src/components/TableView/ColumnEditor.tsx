import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Plus, Trash2, Edit2, Save, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { Column } from '../../types'
import { tablesApi } from '../../services/api'

interface ColumnEditorProps {
  tableName: string
  columns: Column[]
}

interface ColumnFormData {
  name: string
  type: 'text' | 'integer' | 'boolean'
  displayName: string
  required: boolean
}

const ColumnEditor = ({ tableName, columns }: ColumnEditorProps) => {
  const [editingColumn, setEditingColumn] = useState<string | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ColumnFormData>()

  const addColumnMutation = useMutation({
    mutationFn: (columnData: ColumnFormData) => tablesApi.addColumn(tableName, columnData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['table', tableName] })
      toast.success('Column added successfully')
      reset()
      setShowAddForm(false)
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to add column')
    },
  })

  const updateColumnMutation = useMutation({
    mutationFn: ({ columnName, updates }: { columnName: string; updates: Partial<Column> }) =>
      tablesApi.updateColumn(tableName, columnName, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['table', tableName] })
      toast.success('Column updated successfully')
      setEditingColumn(null)
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update column')
    },
  })

  const deleteColumnMutation = useMutation({
    mutationFn: (columnName: string) => tablesApi.deleteColumn(tableName, columnName),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['table', tableName] })
      toast.success('Column deleted successfully')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete column')
    },
  })

  const onSubmit = (data: ColumnFormData) => {
    if (editingColumn) {
      updateColumnMutation.mutate({
        columnName: editingColumn,
        updates: data,
      })
    } else {
      addColumnMutation.mutate(data)
    }
  }

  const startEdit = (column: Column) => {
    setEditingColumn(column.name)
    setValue('name', column.name)
    setValue('type', column.type)
    setValue('displayName', column.displayName)
    setValue('required', column.required)
  }

  const cancelEdit = () => {
    setEditingColumn(null)
    setShowAddForm(false)
    reset()
  }

  const handleDeleteColumn = (columnName: string) => {
    if (window.confirm(`Are you sure you want to delete the column "${columnName}"?`)) {
      deleteColumnMutation.mutate(columnName)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900">Table Columns</h3>
        <button
          onClick={() => setShowAddForm(true)}
          className="btn-primary flex items-center"
          disabled={showAddForm || editingColumn !== null}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Column
        </button>
      </div>

      <div className="space-y-3">
        {columns.map((column) => (
          <div key={column.name} className="card p-4">
            {editingColumn === column.name ? (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Column Name
                    </label>
                    <input
                      {...register('name', {
                        required: 'Column name is required',
                        pattern: {
                          value: /^[a-zA-Z][a-zA-Z0-9_]*$/,
                          message: 'Invalid column name format'
                        }
                      })}
                      className="input w-full"
                    />
                    {errors.name && (
                      <p className="text-red-600 text-sm mt-1">{errors.name.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Data Type
                    </label>
                    <select {...register('type')} className="input w-full">
                      <option value="text">Text</option>
                      <option value="integer">Integer</option>
                      <option value="boolean">Boolean</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Display Name
                    </label>
                    <input
                      {...register('displayName', { required: 'Display name is required' })}
                      className="input w-full"
                    />
                    {errors.displayName && (
                      <p className="text-red-600 text-sm mt-1">{errors.displayName.message}</p>
                    )}
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      {...register('required')}
                      className="h-4 w-4 text-primary-600 rounded border-gray-300"
                    />
                    <label className="ml-2 text-sm text-gray-700">Required field</label>
                  </div>
                </div>

                <div className="flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={updateColumnMutation.isPending}
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Save
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <h4 className="font-medium text-gray-900">{column.displayName}</h4>
                    <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded">
                      {column.type}
                    </span>
                    {column.required && (
                      <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-700 rounded">
                        Required
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">Column: {column.name}</p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => startEdit(column)}
                    className="p-2 text-gray-400 hover:text-primary-600 transition-colors"
                    disabled={editingColumn !== null || showAddForm}
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteColumn(column.name)}
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    disabled={editingColumn !== null || showAddForm}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}

        {showAddForm && (
          <div className="card p-4 border-2 border-primary-200">
            <h4 className="font-medium text-gray-900 mb-4">Add New Column</h4>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Column Name
                  </label>
                  <input
                    {...register('name', {
                      required: 'Column name is required',
                      pattern: {
                        value: /^[a-zA-Z][a-zA-Z0-9_]*$/,
                        message: 'Must start with letter, only letters/numbers/underscores'
                      }
                    })}
                    className="input w-full"
                    placeholder="e.g., customer_name, price, is_active"
                  />
                  {errors.name && (
                    <p className="text-red-600 text-sm mt-1">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Data Type
                  </label>
                  <select {...register('type')} className="input w-full">
                    <option value="text">Text</option>
                    <option value="integer">Integer</option>
                    <option value="boolean">Boolean</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Display Name
                  </label>
                  <input
                    {...register('displayName', { required: 'Display name is required' })}
                    className="input w-full"
                    placeholder="e.g., Customer Name, Price, Is Active"
                  />
                  {errors.displayName && (
                    <p className="text-red-600 text-sm mt-1">{errors.displayName.message}</p>
                  )}
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    {...register('required')}
                    className="h-4 w-4 text-primary-600 rounded border-gray-300"
                  />
                  <label className="ml-2 text-sm text-gray-700">Required field</label>
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="btn-secondary"
                >
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={addColumnMutation.isPending}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {addColumnMutation.isPending ? 'Adding...' : 'Add Column'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {columns.length === 0 && !showAddForm && (
        <div className="text-center py-8 text-gray-500">
          <p>No columns defined yet. Add your first column to get started.</p>
        </div>
      )}
    </div>
  )
}

export default ColumnEditor