import { Routes, Route, Navigate } from 'react-router-dom'
import Navigation from './components/common/Navigation'
import AppView from './components/AppView/AppView'
import TableView from './components/TableView/TableView'
import FormView from './components/FormView/FormView'
import DataEntry from './components/DataEntry/DataEntry'
import About from './components/About/About'

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <main>
        <Routes>
          <Route path="/" element={<AppView />} />
          <Route path="/table-editor" element={<Navigate to="/" replace />} />
          <Route path="/table-editor/:tableName" element={<TableView />} />
          <Route path="/data-entry" element={<Navigate to="/" replace />} />
          <Route path="/data-entry/:tableName" element={<DataEntry />} />
          <Route path="/form-designer" element={<Navigate to="/" replace />} />
          <Route path="/form-designer/:tableName" element={<FormView />} />
          <Route path="/search" element={<ComingSoonPage feature="Search" />} />
          <Route path="/search/:tableName" element={<ComingSoonPage feature="Search" />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

const ComingSoonPage = ({ feature }: { feature: string }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">{feature}</h1>
        <p className="text-gray-600 mb-6">This feature is coming soon!</p>
        <p className="text-sm text-gray-500">
          For now, you can create tables, define columns, and manage records.
        </p>
      </div>
    </div>
  )
}

export default App