const express = require('express');
const { param } = require('express-validator');
const recordController = require('../controllers/recordController');

const router = express.Router();

const validateRecordId = [
  param('recordId').isInt({ min: 1 }).withMessage('Record ID must be a positive integer')
];

router.get('/:tableName/records', recordController.getAllRecords);

router.get('/:tableName/records/:recordId', validateRecordId, recordController.getRecord);

router.post('/:tableName/records', recordController.createRecord);

router.put('/:tableName/records/:recordId', validateRecordId, recordController.updateRecord);

router.delete('/:tableName/records/:recordId', validateRecordId, recordController.deleteRecord);

router.post('/:tableName/search', recordController.searchRecords);

router.get('/:tableName/records/:recordId/navigation', validateRecordId, recordController.getRecordNavigation);

module.exports = router;