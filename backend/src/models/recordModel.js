const db = require('./database');

class RecordModel {
  async getAllRecords(tableName, options = {}) {
    try {
      const dataTableName = `${tableName}_data`;
      const { limit = 50, offset = 0, sortBy = 'id', sortOrder = 'ASC' } = options;
      
      const sql = `
        SELECT * FROM ${dataTableName} 
        ORDER BY ${sortBy} ${sortOrder}
        LIMIT ? OFFSET ?
      `;
      
      const records = await db.all(sql, [limit, offset]);
      const totalCount = await this.getRecordCount(tableName);
      
      return {
        records,
        pagination: {
          total: totalCount,
          limit,
          offset,
          hasMore: offset + limit < totalCount
        }
      };
    } catch (error) {
      throw new Error(`Failed to get records: ${error.message}`);
    }
  }

  async getRecord(tableName, recordId) {
    try {
      const dataTableName = `${tableName}_data`;
      const record = await db.get(`SELECT * FROM ${dataTableName} WHERE id = ?`, [recordId]);
      
      if (!record) {
        throw new Error(`Record with id ${recordId} not found`);
      }
      
      return record;
    } catch (error) {
      throw new Error(`Failed to get record: ${error.message}`);
    }
  }

  async createRecord(tableName, recordData) {
    try {
      const dataTableName = `${tableName}_data`;
      
      const columns = Object.keys(recordData).filter(key => key !== 'id');
      const values = columns.map(col => recordData[col]);
      const placeholders = columns.map(() => '?').join(', ');
      
      const sql = `
        INSERT INTO ${dataTableName} (${columns.join(', ')}) 
        VALUES (${placeholders})
      `;
      
      const result = await db.run(sql, values);
      const newRecord = await this.getRecord(tableName, result.id);
      
      return newRecord;
    } catch (error) {
      throw new Error(`Failed to create record: ${error.message}`);
    }
  }

  async updateRecord(tableName, recordId, recordData) {
    try {
      const dataTableName = `${tableName}_data`;
      
      const columns = Object.keys(recordData).filter(key => key !== 'id');
      const values = columns.map(col => recordData[col]);
      const setClause = columns.map(col => `${col} = ?`).join(', ');
      
      const sql = `
        UPDATE ${dataTableName} 
        SET ${setClause}, updated_at = CURRENT_TIMESTAMP 
        WHERE id = ?
      `;
      
      await db.run(sql, [...values, recordId]);
      const updatedRecord = await this.getRecord(tableName, recordId);
      
      return updatedRecord;
    } catch (error) {
      throw new Error(`Failed to update record: ${error.message}`);
    }
  }

  async deleteRecord(tableName, recordId) {
    try {
      const dataTableName = `${tableName}_data`;
      const result = await db.run(`DELETE FROM ${dataTableName} WHERE id = ?`, [recordId]);
      
      if (result.changes === 0) {
        throw new Error(`Record with id ${recordId} not found`);
      }
      
      return { success: true, deletedId: recordId };
    } catch (error) {
      throw new Error(`Failed to delete record: ${error.message}`);
    }
  }

  async getRecordCount(tableName) {
    try {
      const dataTableName = `${tableName}_data`;
      const result = await db.get(`SELECT COUNT(*) as count FROM ${dataTableName}`);
      return result.count || 0;
    } catch (error) {
      return 0;
    }
  }

  async searchRecords(tableName, searchCriteria) {
    try {
      const dataTableName = `${tableName}_data`;
      
      if (!searchCriteria || Object.keys(searchCriteria).length === 0) {
        return await this.getAllRecords(tableName);
      }

      const conditions = [];
      const values = [];

      Object.entries(searchCriteria).forEach(([column, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          if (typeof value === 'string') {
            conditions.push(`${column} LIKE ?`);
            values.push(`%${value}%`);
          } else {
            conditions.push(`${column} = ?`);
            values.push(value);
          }
        }
      });

      if (conditions.length === 0) {
        return await this.getAllRecords(tableName);
      }

      const sql = `
        SELECT * FROM ${dataTableName} 
        WHERE ${conditions.join(' AND ')}
        ORDER BY id ASC
      `;

      const records = await db.all(sql, values);
      
      return {
        records,
        searchCriteria,
        totalResults: records.length
      };
    } catch (error) {
      throw new Error(`Failed to search records: ${error.message}`);
    }
  }
}

module.exports = new RecordModel();