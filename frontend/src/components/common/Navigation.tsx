import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Database, Table, Edit, Search, BarChart3, Info } from 'lucide-react'
import { clsx } from 'clsx'
import TableSelector from './TableSelector'

const Navigation = () => {
  const location = useLocation()
  const [showTableSelector, setShowTableSelector] = useState<string | null>(null)

  const navItems = [
    { name: 'Dashboard', path: '/', icon: Database, needsTable: false },
    { name: 'Table Editor', path: '/table-editor', icon: Table, needsTable: true },
    { name: 'Form Designer', path: '/form-designer', icon: Edit, needsTable: true },
    { name: 'Data Entry', path: '/data-entry', icon: BarChart3, needsTable: true },
    { name: 'Search', path: '/search', icon: Search, needsTable: true },
    { name: 'About', path: '/about', icon: Info, needsTable: false },
  ]

  const handleNavClick = (e: React.MouseEvent, item: any) => {
    if (item.needsTable) {
      e.preventDefault()
      setShowTableSelector(item.path.replace('/', ''))
    }
  }

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 justify-between">
          <div className="flex">
            <div className="flex flex-shrink-0 items-center">
              <Database className="h-8 w-8 text-primary-600" />
              <span className="ml-2 text-xl font-semibold text-gray-900">
                FileMakr
              </span>
            </div>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.path
                return (
                  <Link
                    key={item.name}
                    to={item.needsTable ? '#' : item.path}
                    onClick={(e) => handleNavClick(e, item)}
                    className={clsx(
                      'inline-flex items-center px-1 pt-1 text-sm font-medium border-b-2 cursor-pointer',
                      isActive
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                    )}
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    {item.name}
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {showTableSelector && (
        <TableSelector
          mode={showTableSelector as 'table-editor' | 'form-designer' | 'data-entry' | 'search'}
          onClose={() => setShowTableSelector(null)}
        />
      )}
    </nav>
  )
}

export default Navigation