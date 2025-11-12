# FileMakr - Web Application Specification

## Overview
A modern web-based database application inspired by FileMaker Pro, allowing users to create custom databases with tables, forms, and relationships. Each application instance uses a single SQLite database file to store all data and metadata.

## Technology Stack
- **Frontend**: React with TypeScript
- **Backend**: Node.js/Express
- **Database**: SQLite3
- **Styling**: Tailwind CSS or similar modern CSS framework
- **State Management**: React Context API or Redux
- **Drag & Drop**: React DnD or similar library for form designer

## Database Architecture

### Core Database Structure
Each application instance maintains a single SQLite database file containing:

1. **adminTable** - Created automatically at startup if not exists
   - Stores application-level configuration
   - Application metadata
   - Global settings

2. **Dynamic Table Pattern** - For each user-created table (e.g., "Cars"):
   - `{tableName}_data` - Actual data records (e.g., `cars_data`)
   - `{tableName}_meta` - Metadata about forms, layouts, column definitions (e.g., `cars_meta`)

### Standard Fields for All Data Tables
Every `{tableName}_data` table must include:
- `id` - INTEGER PRIMARY KEY AUTOINCREMENT (indexed)
- `created_at` - DATETIME DEFAULT CURRENT_TIMESTAMP
- `updated_at` - DATETIME DEFAULT CURRENT_TIMESTAMP
- User-defined columns

### Metadata Table Structure (`{tableName}_meta`)
Stores JSON or structured data for:
- Column definitions (name, type, display properties)
- Form layouts (positions, sizes, fonts)
- Field formatting rules
- Relationship definitions
- View configurations

## Application Pages & Navigation

### Top Menu Navigation
Persistent menu bar with the following pages:
1. **AppView** - Home/Dashboard
2. **TableView** - Table structure editor
3. **FormView** - Form layout designer
4. **DataEntry** - Data entry and editing
5. **Search** - Search and filter records

---

## Page Specifications

### 1. AppView (Dashboard)
**Purpose**: Main landing page showing all created tables

**Features**:
- Display list of all user-created tables
- Show table statistics (record count, last modified)
- Action buttons:
  - **Create New** - Opens TableView for new table creation
  - **Open** - Opens selected table in DataEntry view
  - **Delete** - Deletes table (with confirmation dialog)
    - Removes both `{tableName}_data` and `{tableName}_meta`

**UI Elements**:
- Grid or list view of tables
- Search/filter bar for tables
- Quick stats panel for each table

---

### 2. TableView (Table Structure Editor)
**Purpose**: Define and modify table structure (columns)

**Features**:
- **Create New Table**:
  - Name the table
  - Automatically creates `{tableName}_data` and `{tableName}_meta`
  
- **Column Management**:
  - Add new columns
  - Edit column names
  - Define column data types:
    - Text (VARCHAR)
    - Integer (INTEGER)
    - Boolean (BOOLEAN/TINYINT)
    - (Future: Date, Decimal, etc.)
  - Reorder columns
  - Delete columns (with warning if data exists)

- **Table Properties**:
  - Table name editing
  - Description field
  - Table-level settings

**UI Elements**:
- Column list with inline editing
- Add Column button
- Data type dropdown for each column
- Drag handles for reordering
- Save/Cancel buttons

**Persistence**:
- All column definitions stored in `{tableName}_meta`
- ALTER TABLE statements executed on `{tableName}_data` for structure changes

---

### 3. FormView (Form Layout Designer)
**Purpose**: Create custom visual layouts for data entry forms

**Features**:
- **Canvas-based Designer**:
  - Blank canvas representing the form
  - Drag-and-drop interface
  - Grid/snap-to-grid option

- **Form Elements**:
  - **Field Labels**: Text labels for each column
    - Editable independently of column name
    - Positionable anywhere on canvas
  - **Input Fields**: Visual representation of data entry fields
    - Linked to table columns
    - Move and resize independently
  - **Lines/Dividers**: Simple line drawing tool
    - Create visual sections
    - Horizontal and vertical lines
  - **Text Elements**: Static text for headers/instructions

- **Formatting Options**:
  - **Font Size**: Small, Medium, Large
  - **Font Family**: Monospace, Serif
  - Position (x, y coordinates)
  - Alignment options

- **Layout Management**:
  - Save layout configurations
  - Multiple form layouts per table (optional future enhancement)
  - Preview mode

**UI Elements**:
- Toolbar with element types
- Properties panel for selected element
- Canvas with drag-and-drop
- Formatting controls
- Save Layout button

**Persistence**:
- All form layout data stored as JSON in `{tableName}_meta`
- Structure:
  ```json
  {
    "formLayout": {
      "elements": [
        {
          "type": "label|field|line|text",
          "columnRef": "columnName",
          "position": {"x": 100, "y": 50},
          "size": {"width": 200, "height": 30},
          "font": {
            "size": "medium",
            "family": "serif"
          },
          "text": "Display Label"
        }
      ]
    }
  }
  ```

---

### 4. DataEntry (Data Entry & Editing)
**Purpose**: Create, edit, and navigate through records

**Features**:
- **Form Rendering**:
  - Display form layout from FormView
  - Render input fields according to data types
  - Apply formatting (fonts, sizes, positioning)

- **Record Navigation**:
  - Navigation controls:
    - First Record
    - Previous Record
    - Next Record
    - Last Record
    - Record counter (e.g., "Record 5 of 23")
  - Create New Record button

- **Data Operations**:
  - **Auto-save**: Changes automatically persisted when leaving record
  - **Field Validation**: Based on data type
  - **Edit Mode**: All fields editable in place
  - **New Record**: Creates new row with default values

- **Record Management**:
  - Delete current record (with confirmation)
  - Duplicate record option
  - Record history/audit trail (optional)

**UI Elements**:
- Form canvas with rendered layout
- Navigation bar with arrow buttons
- New Record button
- Status indicator (saved/editing)
- Record counter display

**Persistence**:
- INSERT/UPDATE operations on `{tableName}_data`
- Automatic `updated_at` timestamp update
- Transaction handling for data integrity

---

### 5. Search (Search & Filter)
**Purpose**: Search records and display results

**Features**:
- **Search Interface**:
  - Uses same form layout as DataEntry
  - Each field becomes a search input
  - Support for:
    - Exact match
    - Partial match (LIKE)
    - Range queries (for integers)
    - Boolean filters

- **Search Operations**:
  - "Search" button executes query
  - Combine multiple field criteria (AND logic)
  - Clear search button

- **Results Display**:
  - List view of matching records
  - Show key fields from each record
  - Click record to open in DataEntry view
  - Results count
  - Sort options (by any column)

- **Advanced Features** (optional):
  - Save search criteria
  - Export results
  - OR logic support
  - Saved searches

**UI Elements**:
- Form layout with search inputs
- Search button
- Results grid/list
- Result count display
- Sort controls
- Clear button

**Persistence**:
- Dynamic SQL query generation based on search criteria
- Query results displayed in temporary view
- No persistence of search results (always live query)

---

## Relationships System

### Simple Foreign Key Relationships
**Purpose**: Create lookups between tables

**Features**:
- **Relationship Definition**:
  - Select source table and column (foreign key)
  - Select target table and column (primary key)
  - Automatically creates relationship metadata

- **Form Integration**:
  - Foreign key fields render as dropdown/select
  - Dropdown populated from target table
  - Display meaningful value (not just ID)
  - Auto-update when target table changes

- **Relationship Types**:
  - One-to-Many (primary implementation)
  - Future: Many-to-Many (through junction tables)

**Implementation**:
- Store relationship definitions in `{tableName}_meta`:
  ```json
  {
    "relationships": [
      {
        "sourceColumn": "manufacturer_id",
        "targetTable": "manufacturers",
        "targetColumn": "id",
        "displayColumn": "name"
      }
    ]
  }
  ```

- Generate JOIN queries for related data
- Cascade options for deletes (optional)

---

## Technical Implementation Details

### Database Initialization
```javascript
// Pseudo-code for startup
async function initializeDatabase() {
  // Create adminTable if not exists
  await db.exec(`
    CREATE TABLE IF NOT EXISTS adminTable (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT UNIQUE,
      value TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  // Load application configuration
  // Discover existing tables
  // Initialize app state
}
```

### Table Creation Pattern
```javascript
// When user creates a new table called "cars"
async function createTable(tableName) {
  const dataTableName = `${tableName}_data`;
  const metaTableName = `${tableName}_meta`;
  
  // Create data table with standard fields
  await db.exec(`
    CREATE TABLE ${dataTableName} (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  // Create index on id
  await db.exec(`
    CREATE INDEX idx_${dataTableName}_id ON ${dataTableName}(id)
  `);
  
  // Create metadata table
  await db.exec(`
    CREATE TABLE ${metaTableName} (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      meta_type TEXT, -- 'column', 'form', 'relationship', etc.
      meta_data TEXT, -- JSON blob
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
}
```

### Auto-save Implementation
```javascript
// Trigger save when leaving a record
function handleRecordChange() {
  if (isDirty) {
    await saveRecord(currentRecord);
    updateTimestamp('updated_at');
    setDirty(false);
  }
}

// Attach to navigation events
onBeforeNavigate(() => handleRecordChange());
```

### Metadata Management
Store all design information as JSON in meta tables:
- Column definitions
- Form layouts
- Relationships
- View configurations
- User preferences

Example metadata structure:
```json
{
  "columns": [
    {
      "name": "make",
      "type": "text",
      "displayName": "Manufacturer",
      "required": false,
      "order": 1
    }
  ],
  "formLayouts": {
    "default": {
      "elements": [...]
    }
  },
  "relationships": [...],
  "views": {
    "list": {
      "columns": ["make", "model", "year"],
      "sortBy": "year",
      "sortOrder": "desc"
    }
  }
}
```

---

## User Interface Guidelines

### Design Principles
- **Simplicity**: Clean, uncluttered interface
- **Consistency**: Consistent navigation and actions across pages
- **Immediate Feedback**: Visual confirmation of actions
- **Error Prevention**: Warnings before destructive actions
- **Responsiveness**: Works on desktop and tablet (minimum)

### Visual Design
- Modern, flat design aesthetic
- Clear visual hierarchy
- Adequate spacing and padding
- Accessible color contrasts
- Loading states for async operations

### Keyboard Shortcuts (Future Enhancement)
- Ctrl/Cmd + N: New record
- Ctrl/Cmd + S: Save (manual override)
- Arrow keys: Navigate records
- Ctrl/Cmd + F: Focus search

---

## Data Validation & Constraints

### Field-Level Validation
- **Text**: Max length, pattern matching
- **Integer**: Min/max values, numeric only
- **Boolean**: True/false only
- Required field enforcement

### Table-Level Constraints
- Unique constraints on columns
- Foreign key integrity
- Custom validation rules (future)

---

## Error Handling

### User-Facing Errors
- Friendly error messages
- Suggest corrective actions
- Prevent data loss
- Graceful degradation

### System Errors
- Database connection failures
- File system errors
- Corrupt metadata recovery
- Transaction rollback on failure

---

## Future Enhancements

### Phase 2 Features
- Import/Export (CSV, JSON)
- Report builder
- Calculated fields
- Conditional formatting
- User permissions/roles
- Multi-user support with locking
- Undo/Redo functionality
- Record duplication
- Batch operations

### Phase 3 Features
- Scripting/automation
- Plugins/extensions
- Mobile apps (iOS/Android)
- Cloud sync
- API access
- Templates library
- Advanced relationships (many-to-many)
- Charts and visualizations

---

## Security Considerations

### Data Protection
- SQL injection prevention (parameterized queries)
- Input sanitization
- XSS prevention in form displays
- CSRF protection

### Access Control (Future)
- User authentication
- Role-based permissions
- Table-level access control
- Field-level security

---

## Performance Optimization

### Database Optimization
- Proper indexing on all primary keys
- Indexes on foreign keys
- Query optimization
- Connection pooling
- Prepared statements

### Frontend Optimization
- Lazy loading of records
- Virtual scrolling for large datasets
- Debounced search inputs
- Optimistic UI updates
- Cached metadata

---

## Testing Strategy

### Unit Tests
- Database operations (CRUD)
- Metadata serialization/deserialization
- Validation logic
- Relationship handling

### Integration Tests
- Table creation workflow
- Form designer save/load
- Record navigation
- Search functionality
- Relationship lookups

### E2E Tests
- Complete user workflows
- Cross-page navigation
- Data persistence
- Error scenarios

---

## Development Phases

### Phase 1: Core Infrastructure (MVP)
1. Database initialization and adminTable
2. Basic AppView with table list
3. TableView with column creation
4. Simple DataEntry (no forms)
5. Basic search

### Phase 2: Form Designer
1. FormView canvas implementation
2. Drag-and-drop elements
3. Form rendering in DataEntry
4. Layout persistence

### Phase 3: Relationships & Polish
1. Relationship system
2. Foreign key dropdowns
3. UI/UX improvements
4. Testing and bug fixes

---

## API Endpoints (Backend)

### Table Management
- `GET /api/tables` - List all tables
- `POST /api/tables` - Create new table
- `GET /api/tables/:name` - Get table details
- `PUT /api/tables/:name` - Update table structure
- `DELETE /api/tables/:name` - Delete table

### Column Management
- `POST /api/tables/:name/columns` - Add column
- `PUT /api/tables/:name/columns/:column` - Modify column
- `DELETE /api/tables/:name/columns/:column` - Delete column

### Record Operations
- `GET /api/tables/:name/records` - Get records (with pagination)
- `GET /api/tables/:name/records/:id` - Get single record
- `POST /api/tables/:name/records` - Create record
- `PUT /api/tables/:name/records/:id` - Update record
- `DELETE /api/tables/:name/records/:id` - Delete record

### Metadata Operations
- `GET /api/tables/:name/meta` - Get metadata
- `PUT /api/tables/:name/meta` - Update metadata
- `GET /api/tables/:name/forms` - Get form layouts
- `PUT /api/tables/:name/forms` - Save form layout

### Search Operations
- `POST /api/tables/:name/search` - Search records

### Relationship Operations
- `GET /api/tables/:name/relationships` - Get relationships
- `POST /api/tables/:name/relationships` - Create relationship
- `DELETE /api/tables/:name/relationships/:id` - Delete relationship

---

## File Structure

```
project-root/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── tableController.js
│   │   │   ├── recordController.js
│   │   │   ├── metadataController.js
│   │   │   └── searchController.js
│   │   ├── models/
│   │   │   ├── database.js
│   │   │   ├── tableModel.js
│   │   │   └── recordModel.js
│   │   ├── routes/
│   │   │   ├── tables.js
│   │   │   ├── records.js
│   │   │   └── metadata.js
│   │   ├── middleware/
│   │   │   ├── errorHandler.js
│   │   │   └── validator.js
│   │   ├── utils/
│   │   │   ├── sqlBuilder.js
│   │   │   └── metadataParser.js
│   │   └── app.js
│   ├── database/
│   │   └── app.db (SQLite file)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppView/
│   │   │   ├── TableView/
│   │   │   ├── FormView/
│   │   │   ├── DataEntry/
│   │   │   ├── Search/
│   │   │   └── common/
│   │   ├── contexts/
│   │   │   └── AppContext.js
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── tableService.js
│   │   ├── utils/
│   │   │   └── validators.js
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── README.md
```

---

## Conclusion

This specification provides a complete blueprint for building a FileMaker Pro-inspired web application with modern technologies. The architecture is designed for extensibility, allowing for future enhancements while maintaining a solid foundation of core functionality.

The single SQLite database approach keeps deployment simple while the metadata pattern allows for flexible schema evolution without complex migrations. The relationship system provides essential data modeling capabilities while keeping the implementation straightforward.

Start with Phase 1 to establish the core infrastructure, then progressively add the form designer and relationship features to create a fully functional database application suitable for small to medium-sized projects.