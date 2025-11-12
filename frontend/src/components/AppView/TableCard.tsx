import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Table, Trash2, Edit, ExternalLink } from 'lucide-react'
import toast from 'react-hot-toast'
import { Table as TableType } from '../../types'
import { tablesApi } from '../../services/api'

interface TableCardProps {
  table: TableType
}

const TableCard = ({ table }: TableCardProps) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const queryClient = useQueryClient()

  const deleteMutation = useMutation({
    mutationFn: () => tablesApi.deleteTable(table.name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tables'] })
      toast.success(`Table "${table.name}" deleted successfully`)
      setShowDeleteConfirm(false)
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete table')
    },
  })

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Never'
    return new Date(dateString).toLocaleDateString()
  }

  return (
    <div className="card p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex items-center">
          <Table className="h-8 w-8 text-primary-500" />
          <div className="ml-3">
            <h3 className="text-lg font-medium text-gray-900">{table.name}</h3>
            {table.description && (
              <p className="text-sm text-gray-500 mt-1">{table.description}</p>
            )}
          </div>
        </div>
        <div className="flex space-x-2">
          <Link
            to={`/table-editor/${table.name}`}
            className="p-2 text-gray-400 hover:text-primary-600 transition-colors"
            title="Edit Table Structure"
          >
            <Edit className="h-4 w-4" />
          </Link>
          <Link
            to={`/data-entry/${table.name}`}
            className="p-2 text-gray-400 hover:text-primary-600 transition-colors"
            title="Open Table"
          >
            <ExternalLink className="h-4 w-4" />
          </Link>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="p-2 text-gray-400 hover:text-red-600 transition-colors"
            title="Delete Table"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
        <span>{table.recordCount} records</span>
        <span>Updated {formatDate(table.lastModified)}</span>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Delete Table
            </h3>
            <p className="text-gray-600 mb-4">
              Are you sure you want to delete "{table.name}"? This action cannot be undone and will remove all data.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="btn-secondary"
                disabled={deleteMutation.isPending}
              >
                Cancel
              </button>
              <button
                onClick={() => deleteMutation.mutate()}
                className="btn-danger"
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TableCard