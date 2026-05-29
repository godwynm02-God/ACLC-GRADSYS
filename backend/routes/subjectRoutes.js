const express = require('express');
const router = express.Router();
const { subjectController } = require('../controllers');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, subjectController.getAllSubjects);
router.post('/', authenticate, authorize('admin'), subjectController.createSubject);
router.get('/:id', authenticate, subjectController.getSubjectById);
router.put('/:id', authenticate, authorize('admin', 'teacher'), subjectController.updateSubject);
router.delete('/:id', authenticate, authorize('admin'), subjectController.deleteSubject);
router.get('/:id/grades', authenticate, authorize('admin', 'teacher'), subjectController.getSubjectGrades);

module.exports = router;
