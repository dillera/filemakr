import axios from 'axios'
import { 
  Table, 
  TableStructure, 
  Column, 
  Record, 
  RecordNavigation,
  FormLayout,
  ApiResponse 
} from '../types'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error)
    throw error
  }
)

export const tablesApi = {
  getAllTables: async (): Promise<Table[]> => {
    const { data } = await api.get<ApiResponse<Table[]>>('/tables')
    return data.data || []
  },

  createTable: async (tableName: string, description: string = ''): Promise<{ tableName: string }> => {
    const { data } = await api.post<ApiResponse<{ tableName: string }>>('/tables', {
      tableName,
      description,
    })
    if (!data.success) {
      throw new Error(data.error || 'Failed to create table')
    }
    return data.data!
  },

  getTable: async (tableName: string): Promise<{ name: string; structure: TableStructure; stats: any }> => {
    const { data } = await api.get<ApiResponse<{ name: string; structure: TableStructure; stats: any }>>(`/tables/${tableName}`)
    return data.data!
  },

  deleteTable: async (tableName: string): Promise<void> => {
    await api.delete(`/tables/${tableName}`)
  },

  addColumn: async (tableName: string, column: Omit<Column, 'order'>): Promise<Column> => {
    const { data } = await api.post<ApiResponse<{ column: Column }>>(`/tables/${tableName}/columns`, {
      columnName: column.name,
      columnType: column.type,
      displayName: column.displayName,
      required: column.required,
    })
    return data.data!.column
  },

  updateColumn: async (tableName: string, columnName: string, updates: Partial<Column>): Promise<Column> => {
    const { data } = await api.put<ApiResponse<{ column: Column }>>(`/tables/${tableName}/columns/${columnName}`, updates)
    return data.data!.column
  },

  deleteColumn: async (tableName: string, columnName: string): Promise<void> => {
    await api.delete(`/tables/${tableName}/columns/${columnName}`)
  },

  saveFormLayout: async (tableName: string, formLayout: FormLayout): Promise<void> => {
    await api.put(`/tables/${tableName}/forms`, formLayout)
  },

  getFormLayout: async (tableName: string): Promise<FormLayout> => {
    const { data } = await api.get<ApiResponse<FormLayout>>(`/tables/${tableName}/forms`)
    return data.data || { elements: [] }
  },
}

export const recordsApi = {
  getAllRecords: async (
    tableName: string,
    options: { limit?: number; offset?: number; sortBy?: string; sortOrder?: 'ASC' | 'DESC' } = {}
  ): Promise<{ records: Record[]; pagination: any }> => {
    const params = new URLSearchParams()
    if (options.limit) params.append('limit', options.limit.toString())
    if (options.offset) params.append('offset', options.offset.toString())
    if (options.sortBy) params.append('sortBy', options.sortBy)
    if (options.sortOrder) params.append('sortOrder', options.sortOrder)

    const { data } = await api.get<ApiResponse<{ records: Record[]; pagination: any }>>(`/${tableName}/records?${params}`)
    return data.data!
  },

  getRecord: async (tableName: string, recordId: number): Promise<Record> => {
    const { data } = await api.get<ApiResponse<Record>>(`/${tableName}/records/${recordId}`)
    return data.data!
  },

  createRecord: async (tableName: string, recordData: Omit<Record, 'id' | 'created_at' | 'updated_at'>): Promise<Record> => {
    const { data } = await api.post<ApiResponse<Record>>(`/${tableName}/records`, recordData)
    return data.data!
  },

  updateRecord: async (tableName: string, recordId: number, recordData: Partial<Record>): Promise<Record> => {
    const { data } = await api.put<ApiResponse<Record>>(`/${tableName}/records/${recordId}`, recordData)
    return data.data!
  },

  deleteRecord: async (tableName: string, recordId: number): Promise<void> => {
    await api.delete(`/${tableName}/records/${recordId}`)
  },

  searchRecords: async (tableName: string, searchCriteria: Record<string, any>): Promise<{ records: Record[]; searchCriteria: any; totalResults: number }> => {
    const { data } = await api.post<ApiResponse<{ records: Record[]; searchCriteria: any; totalResults: number }>>(`/${tableName}/search`, searchCriteria)
    return data.data!
  },

  getRecordNavigation: async (tableName: string, recordId: number): Promise<RecordNavigation> => {
    const { data } = await api.get<ApiResponse<RecordNavigation>>(`/${tableName}/records/${recordId}/navigation`)
    return data.data!
  },
}

export default api