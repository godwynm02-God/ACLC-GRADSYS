const express = require('express');
const router = express.Router();
const { studentController } = require('../controllers');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, authorize('admin', 'teacher'), studentController.getAllStudents);
router.post('/', authenticate, authorize('admin'), studentController.createStudent);
router.get('/my-profile', authenticate, studentController.getStudentByUserId);
router.get('/my-grades', authenticate, authorize('student'), studentController.getStudentGrades);
router.get('/my-attendance', authenticate, authorize('student'), studentController.getStudentAttendance);
router.get('/:id', authenticate, authorize('admin', 'teacher'), studentController.getStudentById);
router.put('/:id', authenticate, authorize('admin'), studentController.updateStudent);
router.delete('/:id', authenticate, authorize('admin'), studentController.deleteStudent);

module.exports = router;
