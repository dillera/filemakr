import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Database, Settings } from 'lucide-react'
import { tablesApi } from '../../services/api'
import ColumnEditor from './ColumnEditor'

const TableView = () => {
  const { tableName } = useParams<{ tableName: string }>()

  const { data: tableData, isLoading, error } = useQuery({
    queryKey: ['table', tableName],
    queryFn: () => tableName ? tablesApi.getTable(tableName) : Promise.reject('No table name'),
    enabled: !!tableName,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <div className="text-red-600 mb-2">Error loading table</div>
          <p className="text-gray-600">Table "{tableName}" not found or could not be loaded</p>
          <Link to="/" className="btn-primary mt-4 inline-block">
            Back to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  if (!tableData || !tableName) {
    return null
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
          <span className="text-gray-900">Table Editor</span>
        </nav>

        <div className="flex items-center space-x-3">
          <Database className="h-8 w-8 text-primary-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{tableName}</h1>
            {tableData.structure.description && (
              <p className="text-gray-600">{tableData.structure.description}</p>
            )}
          </div>
        </div>

        <div className="mt-4 flex items-center space-x-6 text-sm text-gray-600">
          <span className="flex items-center">
            <Settings className="h-4 w-4 mr-1" />
            {tableData.structure.columns.length} columns
          </span>
          <span>{tableData.stats.recordCount} records</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <ColumnEditor
            tableName={tableName}
            columns={tableData.structure.columns}
          />
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Link
                to={`/form-designer/${tableName}`}
                className="block w-full btn-primary text-center"
              >
                Design Forms
              </Link>
              <Link
                to={`/data-entry/${tableName}`}
                className="block w-full btn-secondary text-center"
              >
                Enter Data
              </Link>
              <Link
                to={`/search/${tableName}`}
                className="block w-full btn-secondary text-center"
              >
                Search Records
              </Link>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Table Statistics</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Records:</span>
                <span className="font-medium">{tableData.stats.recordCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Columns:</span>
                <span className="font-medium">{tableData.structure.columns.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Last Modified:</span>
                <span className="font-medium text-sm">
                  {tableData.stats.lastModified 
                    ? new Date(tableData.stats.lastModified).toLocaleDateString()
                    : 'Never'
                  }
                </span>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Column Types</h3>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Text - Store text data</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Integer - Store whole numbers</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                <span className="text-sm text-gray-600">Boolean - Store true/false values</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TableView