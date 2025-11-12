const tableModel = require('../models/tableModel');
const { validationResult } = require('express-validator');

class TableController {
  async getAllTables(req, res) {
    try {
      const tables = await tableModel.getAllTables();
      res.json({ success: true, data: tables });
    } catch (error) {
      console.error('Error getting tables:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async createTable(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { tableName, description } = req.body;
      const result = await tableModel.createTable(tableName, description);
      
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      console.error('Error creating table:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getTable(req, res) {
    try {
      const { tableName } = req.params;
      const structure = await tableModel.getTableStructure(tableName);
      const stats = await tableModel.getTableStats(tableName);
      
      res.json({ 
        success: true, 
        data: { 
          name: tableName, 
          structure, 
          stats 
        } 
      });
    } catch (error) {
      console.error('Error getting table:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async deleteTable(req, res) {
    try {
      const { tableName } = req.params;
      await tableModel.deleteTable(tableName);
      
      res.json({ success: true, message: `Table ${tableName} deleted successfully` });
    } catch (error) {
      console.error('Error deleting table:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async addColumn(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { tableName } = req.params;
      const { columnName, columnType, ...columnOptions } = req.body;
      
      const result = await tableModel.addColumn(tableName, columnName, columnType, columnOptions);
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      console.error('Error adding column:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async updateColumn(req, res) {
    try {
      const { tableName, columnName } = req.params;
      const updates = req.body;
      
      const result = await tableModel.updateColumn(tableName, columnName, updates);
      res.json({ success: true, data: result });
    } catch (error) {
      console.error('Error updating column:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async deleteColumn(req, res) {
    try {
      const { tableName, columnName } = req.params;
      await tableModel.deleteColumn(tableName, columnName);
      
      res.json({ success: true, message: `Column ${columnName} deleted successfully` });
    } catch (error) {
      console.error('Error deleting column:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async saveFormLayout(req, res) {
    try {
      const { tableName } = req.params;
      const formLayout = req.body;
      
      await tableModel.saveMetadata(tableName, 'form_layout', formLayout);
      res.json({ success: true, message: 'Form layout saved successfully' });
    } catch (error) {
      console.error('Error saving form layout:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getFormLayout(req, res) {
    try {
      const { tableName } = req.params;
      const formLayout = await tableModel.getMetadata(tableName, 'form_layout');
      
      res.json({ success: true, data: formLayout || { elements: [] } });
    } catch (error) {
      console.error('Error getting form layout:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

module.exports = new TableController();