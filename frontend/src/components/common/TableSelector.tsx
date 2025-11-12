import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, Table } from 'lucide-react'
import { tablesApi } from '../../services/api'

interface TableSelectorProps {
  mode: 'table-editor' | 'form-designer' | 'data-entry' | 'search'
  onClose: () => void
}

const TableSelector = ({ mode, onClose }: TableSelectorProps) => {
  const navigate = useNavigate()
  
  const { data: tables = [], isLoading } = useQuery({
    queryKey: ['tables'],
    queryFn: tablesApi.getAllTables,
  })

  const handleTableSelect = (tableName: string) => {
    navigate(`/${mode}/${tableName}`)
    onClose()
  }

  const getModeTitle = () => {
    switch (mode) {
      case 'table-editor': return 'Select Table to Edit'
      case 'form-designer': return 'Select Table for Form Design'
      case 'data-entry': return 'Select Table for Data Entry'
      case 'search': return 'Select Table to Search'
      default: return 'Select Table'
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 max-h-96">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">{getModeTitle()}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ×
          </button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
          </div>
        ) : tables.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Table className="h-8 w-8 mx-auto mb-3 text-gray-400" />
            <p>No tables available.</p>
            <p className="text-sm mt-2">Create a table first in the Dashboard.</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {tables.map((table) => (
              <button
                key={table.name}
                onClick={() => handleTableSelect(table.name)}
                className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 hover:border-primary-300 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-gray-900">{table.name}</div>
                    {table.description && (
                      <div className="text-sm text-gray-500">{table.description}</div>
                    )}
                  </div>
                  <div className="text-xs text-gray-500">
                    {table.recordCount} records
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        <div className="mt-6 text-center">
          <button
            onClick={onClose}
            className="btn-secondary"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

export default TableSelector