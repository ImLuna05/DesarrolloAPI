const express = require('express');
const router = express.Router();
const ServicesController = require('../controllers/services.controller');

router.get('/', ServicesController.getAll);
router.get('/:id', ServicesController.getById);
router.post('/', ServicesController.create);
router.put('/:id', ServicesController.update);
router.delete('/:id', ServicesController.remove);

module.exports = router;