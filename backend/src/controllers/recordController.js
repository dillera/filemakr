const recordModel = require('../models/recordModel');
const { validationResult } = require('express-validator');

class RecordController {
  async getAllRecords(req, res) {
    try {
      const { tableName } = req.params;
      const options = {
        limit: parseInt(req.query.limit) || 50,
        offset: parseInt(req.query.offset) || 0,
        sortBy: req.query.sortBy || 'id',
        sortOrder: req.query.sortOrder || 'ASC'
      };

      const result = await recordModel.getAllRecords(tableName, options);
      res.json({ success: true, data: result });
    } catch (error) {
      console.error('Error getting records:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getRecord(req, res) {
    try {
      const { tableName, recordId } = req.params;
      const record = await recordModel.getRecord(tableName, parseInt(recordId));
      
      res.json({ success: true, data: record });
    } catch (error) {
      console.error('Error getting record:', error);
      if (error.message.includes('not found')) {
        res.status(404).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: error.message });
      }
    }
  }

  async createRecord(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { tableName } = req.params;
      const recordData = req.body;
      
      const newRecord = await recordModel.createRecord(tableName, recordData);
      res.status(201).json({ success: true, data: newRecord });
    } catch (error) {
      console.error('Error creating record:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async updateRecord(req, res) {
    try {
      const { tableName, recordId } = req.params;
      const recordData = req.body;
      
      const updatedRecord = await recordModel.updateRecord(tableName, parseInt(recordId), recordData);
      res.json({ success: true, data: updatedRecord });
    } catch (error) {
      console.error('Error updating record:', error);
      if (error.message.includes('not found')) {
        res.status(404).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: error.message });
      }
    }
  }

  async deleteRecord(req, res) {
    try {
      const { tableName, recordId } = req.params;
      const result = await recordModel.deleteRecord(tableName, parseInt(recordId));
      
      res.json({ success: true, data: result });
    } catch (error) {
      console.error('Error deleting record:', error);
      if (error.message.includes('not found')) {
        res.status(404).json({ success: false, error: error.message });
      } else {
        res.status(500).json({ success: false, error: error.message });
      }
    }
  }

  async searchRecords(req, res) {
    try {
      const { tableName } = req.params;
      const searchCriteria = req.body;
      
      const result = await recordModel.searchRecords(tableName, searchCriteria);
      res.json({ success: true, data: result });
    } catch (error) {
      console.error('Error searching records:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getRecordNavigation(req, res) {
    try {
      const { tableName, recordId } = req.params;
      const currentId = parseInt(recordId);
      
      const allRecords = await recordModel.getAllRecords(tableName);
      const records = allRecords.records;
      
      const currentIndex = records.findIndex(record => record.id === currentId);
      const totalRecords = records.length;
      
      const navigation = {
        currentIndex: currentIndex + 1,
        totalRecords,
        firstId: records.length > 0 ? records[0].id : null,
        lastId: records.length > 0 ? records[records.length - 1].id : null,
        previousId: currentIndex > 0 ? records[currentIndex - 1].id : null,
        nextId: currentIndex < records.length - 1 ? records[currentIndex + 1].id : null,
        hasNext: currentIndex < records.length - 1,
        hasPrevious: currentIndex > 0
      };
      
      res.json({ success: true, data: navigation });
    } catch (error) {
      console.error('Error getting record navigation:', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

module.exports = new RecordController();