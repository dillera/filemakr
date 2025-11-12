const express = require('express');
const { body, param } = require('express-validator');
const tableController = require('../controllers/tableController');

const router = express.Router();

const validateTableName = [
  body('tableName')
    .isLength({ min: 1, max: 50 })
    .matches(/^[a-zA-Z][a-zA-Z0-9_]*$/)
    .withMessage('Table name must start with a letter and contain only letters, numbers, and underscores')
];

const validateColumnName = [
  body('columnName')
    .isLength({ min: 1, max: 50 })
    .matches(/^[a-zA-Z][a-zA-Z0-9_]*$/)
    .withMessage('Column name must start with a letter and contain only letters, numbers, and underscores')
];

router.get('/', tableController.getAllTables);

router.post('/', validateTableName, tableController.createTable);

router.get('/:tableName', tableController.getTable);

router.delete('/:tableName', tableController.deleteTable);

router.post('/:tableName/columns', validateColumnName, tableController.addColumn);

router.put('/:tableName/columns/:columnName', tableController.updateColumn);

router.delete('/:tableName/columns/:columnName', tableController.deleteColumn);

router.get('/:tableName/forms', tableController.getFormLayout);

router.put('/:tableName/forms', tableController.saveFormLayout);

module.exports = router;