# FileMakr

A modern web-based database application inspired by FileMaker Pro, built with React, TypeScript, Node.js, Express, and SQLite.

## 🚀 Features

**Phase 1 (MVP) - Completed:**
- ✅ **Dashboard (AppView)** - Manage all your tables in one place
- ✅ **Table Editor (TableView)** - Create tables and define columns with different data types
- ✅ **Form Designer** - Visual drag-and-drop form layout creator with grid snapping
- ✅ **Data Entry** - Add, edit, and navigate through records with custom form layouts
- ✅ **SQLite Database** - Single file database with automatic table management
- ✅ **Responsive UI** - Modern, clean interface built with Tailwind CSS
- ✅ **Type Safety** - Full TypeScript implementation
- ✅ **Real-time Updates** - Automatic UI updates with React Query

**Phase 2 Features:**
- ✅ **Form Designer** - Visual drag-and-drop canvas for custom layouts
- ✅ **Grid System** - Configurable grid with snap-to-grid functionality
- ✅ **Element Library** - Labels, fields, text elements, and lines
- ✅ **Property Panel** - Comprehensive element customization
- ✅ **Form Preview** - Interactive preview with sample data
- ✅ **Layout Integration** - Seamless integration with data entry

**Coming Soon:**
- 🔄 **Search & Filter** - Advanced search capabilities
- 🔄 **Relationships** - Foreign key relationships between tables
- 🔄 **Import/Export** - CSV and JSON data exchange

## 🏗️ Architecture

### Backend
- **Node.js + Express** - RESTful API server
- **SQLite3** - Embedded database with automatic schema management
- **Dynamic Tables** - Each user table creates `{tableName}_data` and `{tableName}_meta` tables
- **JSON Metadata** - Form layouts, relationships, and configurations stored as JSON

### Frontend
- **React + TypeScript** - Type-safe component architecture
- **Tailwind CSS** - Modern, responsive styling
- **React Query** - Server state management and caching
- **React Router** - Client-side routing
- **Vite** - Fast development and building

### Data Model
```
adminTable - Application configuration
{tableName}_data - Actual record data (id, created_at, updated_at, user_columns...)
{tableName}_meta - Metadata (columns, forms, relationships as JSON)
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn

### 1. Clone and Install
```bash
git clone <repository-url>
cd fileMakr

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies  
cd ../frontend
npm install
```

### 2. Start the Servers

**Backend (Terminal 1):**
```bash
cd backend
npm start
# Server runs on http://localhost:3001
```

**Frontend (Terminal 2):**
```bash
cd frontend  
npm run dev
# App runs on http://localhost:3000
```

### 3. Open the Application
Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

## 📖 Usage Guide

### Creating Your First Table

1. **Navigate to Dashboard** - Open the app to see the main dashboard
2. **Create New Table** - Click "Create New Table" button
3. **Define Table** - Enter a table name (e.g., "customers") and optional description
4. **Add Columns** - Go to Table Editor to add columns with different data types:
   - **Text** - Store text data (names, descriptions, etc.)
   - **Integer** - Store whole numbers (ages, quantities, etc.) 
   - **Boolean** - Store true/false values (active status, etc.)

### Managing Records

1. **Open Data Entry** - Click "Open" on any table or use the Data Entry menu
2. **Add Records** - Click "New Record" to create your first record
3. **Edit Records** - Click "Edit" to modify existing records
4. **Navigate Records** - Use navigation arrows to move between records
5. **Delete Records** - Use the trash icon to delete records (with confirmation)

### Table Structure Management

1. **Access Table Editor** - Use the table editor from dashboard or menu
2. **Add Columns** - Add new columns with validation
3. **Modify Columns** - Edit column properties like display name and requirements
4. **Reorder Columns** - Drag to reorder column display
5. **Delete Columns** - Remove columns with data protection warnings

### Form Designer

1. **Access Form Designer** - Click "Design Forms" from table editor or use the navigation menu
2. **Add Elements** - Drag elements from the toolbar to create your layout:
   - **Labels** - Static text labels for field names
   - **Fields** - Input fields linked to table columns
   - **Text Elements** - Custom text for headers or instructions
   - **Lines** - Visual dividers and separators
3. **Customize Elements** - Select any element to edit properties:
   - Position and size
   - Font family and size
   - Text content
   - Column linking (for fields)
4. **Grid Tools** - Use grid snapping for precise alignment:
   - Toggle grid on/off
   - Adjust grid size (5px, 10px, 20px, 25px)
   - Quick alignment actions
5. **Preview & Save** - Test your form with preview mode before saving
6. **Auto-Generate** - Use "Create All Fields" for quick form creation

## 🔧 API Endpoints

### Tables
```bash
GET    /api/tables              # List all tables
POST   /api/tables              # Create new table  
GET    /api/tables/:name        # Get table details
DELETE /api/tables/:name        # Delete table

POST   /api/tables/:name/columns                # Add column
PUT    /api/tables/:name/columns/:column        # Update column
DELETE /api/tables/:name/columns/:column        # Delete column
```

### Records
```bash
GET    /api/:table/records           # Get all records
GET    /api/:table/records/:id       # Get single record
POST   /api/:table/records           # Create record
PUT    /api/:table/records/:id       # Update record  
DELETE /api/:table/records/:id       # Delete record
POST   /api/:table/search            # Search records
```

### Health Check
```bash
GET /api/health                      # API status check
```

## 🗂️ Project Structure

```
fileMakr/
├── backend/
│   ├── src/
│   │   ├── controllers/     # API route handlers
│   │   ├── models/          # Database models and logic
│   │   ├── routes/          # Express route definitions
│   │   ├── middleware/      # Error handling, validation
│   │   └── app.js          # Express app entry point
│   ├── database/           # SQLite database files
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── AppView/    # Dashboard components
│   │   │   ├── TableView/  # Table editor components
│   │   │   ├── DataEntry/  # Record management
│   │   │   └── common/     # Shared components
│   │   ├── services/       # API client
│   │   ├── types/          # TypeScript definitions
│   │   └── App.tsx         # Main app component
│   └── package.json
└── CLAUDE.md              # Detailed specification
```

## 🧪 Development

### Backend Development
```bash
cd backend
npm run dev     # Start with nodemon for auto-reload
npm test        # Run tests (when available)
```

### Frontend Development  
```bash
cd frontend
npm run dev        # Start Vite dev server
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Run ESLint
npm run type-check # TypeScript type checking
```

### Database Management
The SQLite database is automatically created at `backend/database/app.db`. You can inspect it using any SQLite browser or CLI tools.

## 🔒 Security Features

- **Input Validation** - All user inputs validated on both client and server
- **SQL Injection Protection** - Parameterized queries throughout  
- **CORS Protection** - Configured for frontend-backend communication
- **Helmet Security** - Security headers for production
- **XSS Prevention** - Input sanitization and safe rendering

## 🚦 Status & Roadmap

**Current Version: v1.5.0 (Form Designer Complete)**
- ✅ Core table and record management
- ✅ Multiple data types support  
- ✅ Responsive UI
- ✅ TypeScript throughout
- ✅ **Form Designer** - Full visual layout system
- ✅ **Drag & Drop** - Intuitive element placement
- ✅ **Grid System** - Precise positioning tools
- ✅ **Interactive Preview** - Test forms before saving

**Next Phase: v1.6.0**
- 🔄 Advanced Search & Filtering
- 🔄 Data Export/Import
- 🔄 Form Templates & Themes

**Future Phases:**
- Relationships & Foreign Keys
- Reporting & Analytics  
- Multi-user Support
- Cloud Deployment Options

## 🤝 Contributing

This is a learning project, but contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🙋‍♂️ Support

For questions or issues:
- Check the [project specification](./CLAUDE.md) for detailed technical information
- Open an issue in the repository
- Review the code documentation for implementation details

---

**Built with ❤️ using modern web technologies**