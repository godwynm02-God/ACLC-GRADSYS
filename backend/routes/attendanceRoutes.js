const express = require('express');
const router = express.Router();
const { attendanceController } = require('../controllers');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, attendanceController.getAllAttendance);
router.post('/', authenticate, authorize('admin', 'teacher'), attendanceController.recordAttendance);
router.get('/summary/:studentId', authenticate, attendanceController.getStudentAttendanceSummary);
router.get('/:id', authenticate, attendanceController.getAttendanceById);
router.put('/:id', authenticate, authorize('admin', 'teacher'), attendanceController.updateAttendance);
router.delete('/:id', authenticate, authorize('admin'), attendanceController.deleteAttendance);

module.exports = router;
