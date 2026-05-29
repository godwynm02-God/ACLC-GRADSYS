const express = require('express');
const router = express.Router();
const { teacherController } = require('../controllers');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, authorize('admin'), teacherController.getAllTeachers);
router.post('/', authenticate, authorize('admin'), teacherController.createTeacher);
router.get('/my-profile', authenticate, authorize('teacher'), teacherController.getTeacherByUserId);
router.get('/my-subjects', authenticate, authorize('teacher'), teacherController.getTeacherSubjects);
router.get('/my-students', authenticate, authorize('teacher'), teacherController.getTeacherStudents);
router.get('/:id', authenticate, authorize('admin'), teacherController.getTeacherById);
router.put('/:id', authenticate, authorize('admin'), teacherController.updateTeacher);
router.delete('/:id', authenticate, authorize('admin'), teacherController.deleteTeacher);

module.exports = router;
