const { Teacher, User, Subject, Grade, Attendance, Archive, Student } = require('../models');

exports.createTeacher = async (req, res) => {
  try {
    const { email, password, firstName, lastName, contactNumber, address, employeeId, department } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const existingTeacher = await Teacher.findOne({ employeeId });
    if (existingTeacher) {
      return res.status(400).json({ message: 'Employee ID already exists' });
    }

    const user = await User.create({
      email,
      password,
      firstName,
      lastName,
      role: 'teacher',
      contactNumber,
      address
    });

    const teacher = await Teacher.create({
      userId: user._id,
      employeeId,
      department
    });

    const populatedTeacher = await Teacher.findById(teacher._id).populate('userId', 'firstName lastName email contactNumber');

    res.status(201).json(populatedTeacher);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getAllTeachers = async (req, res) => {
  try {
    const { department, status } = req.query;
    const filter = {};
    if (department) filter.department = department;
    if (status) filter.status = status;

    const teachers = await Teacher.find(filter)
      .populate('userId', 'firstName lastName email contactNumber')
      .populate('subjects')
      .sort({ createdAt: -1 });

    res.json(teachers);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getTeacherById = async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id)
      .populate('userId', 'firstName lastName email contactNumber')
      .populate('subjects');

    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    res.json(teacher);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getTeacherByUserId = async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ userId: req.user.id })
      .populate('userId', 'firstName lastName email contactNumber address')
      .populate('subjects');

    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    res.json(teacher);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateTeacher = async (req, res) => {
  try {
    const { department, subjects, status } = req.body;

    const teacher = await Teacher.findByIdAndUpdate(
      req.params.id,
      { department, subjects, status },
      { new: true }
    )
      .populate('userId', 'firstName lastName email contactNumber')
      .populate('subjects');

    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    res.json(teacher);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getTeacherSubjects = async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ userId: req.user.id });
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher profile not found' });
    }

    const subjects = await Subject.find({ teacherId: teacher._id })
      .populate('teacherId', 'firstName lastName');

    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getTeacherStudents = async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ userId: req.user.id });
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher profile not found' });
    }

    const { program, year, section } = req.query;

    // Get subjects taught by this teacher
    const subjects = await Subject.find({ teacherId: teacher._id });
    const subjectIds = subjects.map(s => s._id);

    // Get distinct student IDs from grades for these subjects
    const studentIds = await Grade.distinct('studentId', { subjectId: { $in: subjectIds } });

    // Build student filter
    const studentFilter = { _id: { $in: studentIds } };
    if (program) studentFilter.program = program;
    if (year) studentFilter.year = parseInt(year);
    if (section) studentFilter.section = section;

    const students = await Student.find(studentFilter)
      .populate('userId', 'firstName lastName email');

    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteTeacher = async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id).populate('userId').populate('subjects');
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    const archiveData = {
      ...teacher.toObject(),
      userId: {
        email: teacher.userId.email,
        firstName: teacher.userId.firstName,
        lastName: teacher.userId.lastName,
        contactNumber: teacher.userId.contactNumber,
        address: teacher.userId.address
      }
    };

    await Archive.create({
      entityType: 'teacher',
      entityId: teacher._id,
      data: archiveData,
      deletedBy: req.user?.id
    });

    await User.findByIdAndDelete(teacher.userId._id);
    await Subject.updateMany({ teacherId: teacher._id }, { $unset: { teacherId: 1 } });
    await Teacher.findByIdAndDelete(req.params.id);

    res.json({ message: 'Teacher archived successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
