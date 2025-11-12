export interface Table {
  name: string
  description: string
  recordCount: number
  lastModified: string | null
}

export interface Column {
  name: string
  type: 'text' | 'integer' | 'boolean'
  displayName: string
  required: boolean
  order: number
}

export interface TableStructure {
  description: string
  columns: Column[]
  formLayouts: {
    default: FormLayout
  }
  relationships: Relationship[]
  views: {
    list: {
      columns: string[]
      sortBy: string
      sortOrder: 'asc' | 'desc'
    }
  }
}

export interface FormElement {
  type: 'label' | 'field' | 'line' | 'text'
  columnRef?: string
  position: { x: number; y: number }
  size: { width: number; height: number }
  font: {
    size: 'small' | 'medium' | 'large'
    family: 'sans' | 'serif' | 'mono'
  }
  text: string
  id: string
}

export interface FormLayout {
  elements: FormElement[]
}

export interface Relationship {
  sourceColumn: string
  targetTable: string
  targetColumn: string
  displayColumn: string
}

export interface Record {
  id: number
  created_at: string
  updated_at: string
  [key: string]: any
}

export interface RecordNavigation {
  currentIndex: number
  totalRecords: number
  firstId: number | null
  lastId: number | null
  previousId: number | null
  nextId: number | null
  hasNext: boolean
  hasPrevious: boolean
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  errors?: Array<{ msg: string; param: string }>
}