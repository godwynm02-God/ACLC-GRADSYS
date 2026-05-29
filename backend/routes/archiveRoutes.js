const express = require('express');
const router = express.Router();
const { archiveController } = require('../controllers');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, authorize('admin'), archiveController.getAllArchived);
router.post('/', authenticate, authorize('admin'), archiveController.createArchive);
router.post('/:id/restore', authenticate, authorize('admin'), archiveController.restoreArchived);
router.delete('/:id', authenticate, authorize('admin'), archiveController.deleteArchive);

module.exports = router;
