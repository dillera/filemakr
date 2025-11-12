const db = require('./database');

class TableModel {
  async createTable(tableName, description = '') {
    try {
      await db.createTable(tableName);
      
      const initialMetadata = {
        description,
        columns: [],
        formLayouts: {
          default: {
            elements: []
          }
        },
        relationships: [],
        views: {
          list: {
            columns: [],
            sortBy: 'id',
            sortOrder: 'asc'
          }
        }
      };

      await this.saveMetadata(tableName, 'table_config', initialMetadata);
      
      return { success: true, tableName };
    } catch (error) {
      throw new Error(`Failed to create table: ${error.message}`);
    }
  }

  async deleteTable(tableName) {
    try {
      await db.dropTable(tableName);
      return { success: true };
    } catch (error) {
      throw new Error(`Failed to delete table: ${error.message}`);
    }
  }

  async getAllTables() {
    try {
      const tableNames = await db.getAllTables();
      const tables = [];

      for (const tableName of tableNames) {
        const stats = await this.getTableStats(tableName);
        const metadata = await this.getMetadata(tableName, 'table_config');
        
        tables.push({
          name: tableName,
          description: metadata?.description || '',
          recordCount: stats.recordCount,
          lastModified: stats.lastModified
        });
      }

      return tables;
    } catch (error) {
      throw new Error(`Failed to get tables: ${error.message}`);
    }
  }

  async getTableStats(tableName) {
    try {
      const dataTableName = `${tableName}_data`;
      
      const countResult = await db.get(`SELECT COUNT(*) as count FROM ${dataTableName}`);
      const lastModResult = await db.get(`SELECT MAX(updated_at) as last_modified FROM ${dataTableName}`);
      
      return {
        recordCount: countResult.count || 0,
        lastModified: lastModResult.last_modified || null
      };
    } catch (error) {
      return { recordCount: 0, lastModified: null };
    }
  }

  async addColumn(tableName, columnName, columnType = 'TEXT', columnOptions = {}) {
    try {
      const dataTableName = `${tableName}_data`;
      let sqlType = 'TEXT';
      
      switch (columnType.toLowerCase()) {
        case 'integer':
          sqlType = 'INTEGER';
          break;
        case 'boolean':
          sqlType = 'BOOLEAN';
          break;
        case 'text':
        default:
          sqlType = 'TEXT';
          break;
      }

      await db.run(`ALTER TABLE ${dataTableName} ADD COLUMN ${columnName} ${sqlType}`);

      const metadata = await this.getMetadata(tableName, 'table_config') || {};
      if (!metadata.columns) metadata.columns = [];

      const newColumn = {
        name: columnName,
        type: columnType,
        displayName: columnOptions.displayName || columnName,
        required: columnOptions.required || false,
        order: metadata.columns.length + 1,
        ...columnOptions
      };

      metadata.columns.push(newColumn);
      await this.saveMetadata(tableName, 'table_config', metadata);

      return { success: true, column: newColumn };
    } catch (error) {
      throw new Error(`Failed to add column: ${error.message}`);
    }
  }

  async updateColumn(tableName, columnName, updates) {
    try {
      const metadata = await this.getMetadata(tableName, 'table_config') || {};
      if (!metadata.columns) metadata.columns = [];

      const columnIndex = metadata.columns.findIndex(col => col.name === columnName);
      if (columnIndex === -1) {
        throw new Error(`Column ${columnName} not found`);
      }

      metadata.columns[columnIndex] = { ...metadata.columns[columnIndex], ...updates };
      await this.saveMetadata(tableName, 'table_config', metadata);

      return { success: true, column: metadata.columns[columnIndex] };
    } catch (error) {
      throw new Error(`Failed to update column: ${error.message}`);
    }
  }

  async deleteColumn(tableName, columnName) {
    try {
      const metadata = await this.getMetadata(tableName, 'table_config') || {};
      if (!metadata.columns) metadata.columns = [];

      metadata.columns = metadata.columns.filter(col => col.name !== columnName);
      await this.saveMetadata(tableName, 'table_config', metadata);

      return { success: true };
    } catch (error) {
      throw new Error(`Failed to delete column: ${error.message}`);
    }
  }

  async getTableStructure(tableName) {
    try {
      const metadata = await this.getMetadata(tableName, 'table_config');
      return metadata || { columns: [], formLayouts: {}, relationships: [] };
    } catch (error) {
      throw new Error(`Failed to get table structure: ${error.message}`);
    }
  }

  async saveMetadata(tableName, metaType, metaData) {
    try {
      const metaTableName = `${tableName}_meta`;
      const existingMeta = await db.get(
        `SELECT id FROM ${metaTableName} WHERE meta_type = ?`,
        [metaType]
      );

      const jsonData = JSON.stringify(metaData);

      if (existingMeta) {
        await db.run(
          `UPDATE ${metaTableName} SET meta_data = ?, updated_at = CURRENT_TIMESTAMP WHERE meta_type = ?`,
          [jsonData, metaType]
        );
      } else {
        await db.run(
          `INSERT INTO ${metaTableName} (meta_type, meta_data) VALUES (?, ?)`,
          [metaType, jsonData]
        );
      }

      return true;
    } catch (error) {
      throw new Error(`Failed to save metadata: ${error.message}`);
    }
  }

  async getMetadata(tableName, metaType) {
    try {
      const metaTableName = `${tableName}_meta`;
      const result = await db.get(
        `SELECT meta_data FROM ${metaTableName} WHERE meta_type = ?`,
        [metaType]
      );

      return result ? JSON.parse(result.meta_data) : null;
    } catch (error) {
      console.error(`Failed to get metadata for ${tableName}:`, error);
      return null;
    }
  }
}

module.exports = new TableModel();