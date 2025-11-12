const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class Database {
  constructor() {
    this.db = null;
    this.dbPath = path.join(__dirname, '../../database/app.db');
  }

  async connect() {
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(this.dbPath, (err) => {
        if (err) {
          console.error('Error opening database:', err);
          reject(err);
        } else {
          console.log('Connected to SQLite database');
          resolve();
        }
      });
    });
  }

  async initialize() {
    try {
      await this.connect();
      await this.createAdminTable();
      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Database initialization failed:', error);
      throw error;
    }
  }

  async createAdminTable() {
    const sql = `
      CREATE TABLE IF NOT EXISTS adminTable (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        key TEXT UNIQUE,
        value TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;

    return new Promise((resolve, reject) => {
      this.db.run(sql, (err) => {
        if (err) {
          reject(err);
        } else {
          console.log('Admin table created/verified');
          resolve();
        }
      });
    });
  }

  async run(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID, changes: this.changes });
        }
      });
    });
  }

  async get(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  async all(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  async close() {
    return new Promise((resolve, reject) => {
      if (this.db) {
        this.db.close((err) => {
          if (err) {
            reject(err);
          } else {
            console.log('Database connection closed');
            resolve();
          }
        });
      } else {
        resolve();
      }
    });
  }

  async createTable(tableName) {
    const dataTableName = `${tableName}_data`;
    const metaTableName = `${tableName}_meta`;

    try {
      await this.run(`
        CREATE TABLE ${dataTableName} (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await this.run(`
        CREATE INDEX idx_${dataTableName}_id ON ${dataTableName}(id)
      `);

      await this.run(`
        CREATE TABLE ${metaTableName} (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          meta_type TEXT,
          meta_data TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      console.log(`Tables created: ${dataTableName}, ${metaTableName}`);
      return true;
    } catch (error) {
      console.error(`Error creating table ${tableName}:`, error);
      throw error;
    }
  }

  async dropTable(tableName) {
    const dataTableName = `${tableName}_data`;
    const metaTableName = `${tableName}_meta`;

    try {
      await this.run(`DROP TABLE IF EXISTS ${dataTableName}`);
      await this.run(`DROP TABLE IF EXISTS ${metaTableName}`);
      console.log(`Tables dropped: ${dataTableName}, ${metaTableName}`);
      return true;
    } catch (error) {
      console.error(`Error dropping table ${tableName}:`, error);
      throw error;
    }
  }

  async getAllTables() {
    const sql = `
      SELECT name FROM sqlite_master 
      WHERE type='table' 
      AND name LIKE '%_data' 
      AND name != 'adminTable'
    `;
    
    try {
      const tables = await this.all(sql);
      return tables.map(table => table.name.replace('_data', ''));
    } catch (error) {
      console.error('Error getting tables:', error);
      throw error;
    }
  }
}

module.exports = new Database();