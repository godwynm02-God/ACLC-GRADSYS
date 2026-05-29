const express = require('express');
const router = express.Router();
const { gradeController } = require('../controllers');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, gradeController.getAllGrades);
router.post('/', authenticate, authorize('admin', 'teacher'), gradeController.createGrade);
router.post('/bulk', authenticate, authorize('admin', 'teacher'), gradeController.bulkCreateGrades);
router.get('/:id', authenticate, gradeController.getGradeById);
router.put('/:id', authenticate, authorize('admin', 'teacher'), gradeController.updateGrade);
router.put('/:id/submit', authenticate, authorize('teacher'), gradeController.submitGrade);
router.delete('/:id', authenticate, authorize('admin'), gradeController.deleteGrade);

module.exports = router;
