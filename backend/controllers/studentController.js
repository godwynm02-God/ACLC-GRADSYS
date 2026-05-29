const { Student, User, Grade, Attendance, Archive } = require('../models');

exports.createStudent = async (req, res) => {
  try {
    const { email, password, firstName, lastName, contactNumber, address, studentId, program, year, section } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const existingStudent = await Student.findOne({ studentId });
    if (existingStudent) {
      return res.status(400).json({ message: 'Student ID already exists' });
    }

    const user = await User.create({
      email,
      password,
      firstName,
      lastName,
      role: 'student',
      contactNumber,
      address
    });

    const student = await Student.create({
      userId: user._id,
      studentId,
      program,
      year,
      section,
    });

    const populatedStudent = await Student.findById(student._id).populate('userId', 'firstName lastName email contactNumber');

    res.status(201).json(populatedStudent);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getAllStudents = async (req, res) => {
  try {
    const { program, year, section, status } = req.query;
    const filter = {};

    if (program) filter.program = program;
    if (year) filter.year = parseInt(year);
    if (section) filter.section = section;
    if (status) filter.status = status;

    const students = await Student.find(filter)
      .populate('userId', 'firstName lastName email contactNumber')
      .sort({ createdAt: -1 });

    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('userId', 'firstName lastName email contactNumber address');

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getStudentByUserId = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.params.userId })
      .populate('userId', 'firstName lastName email contactNumber address');

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    const { program, year, section, status } = req.body;

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { program, year, section, status },
      { new: true }
    ).populate('userId', 'firstName lastName email contactNumber');

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getStudentGrades = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user.id });
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const { academicYear, semester } = req.query;
    const filter = { studentId: student._id };
    if (academicYear) filter.academicYear = academicYear;
    if (semester) filter.semester = semester;

    const grades = await Grade.find(filter)
      .populate('subjectId', 'code name units')
      .sort({ createdAt: -1 });

    res.json(grades);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getStudentAttendance = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user.id });
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const { subjectId, startDate, endDate, status } = req.query;
    const filter = { studentId: student._id };
    if (subjectId) filter.subjectId = subjectId;
    if (status) filter.status = status;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const attendance = await Attendance.find(filter)
      .populate('subjectId', 'code name')
      .sort({ date: -1 });

    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate('userId');
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const archiveData = {
      ...student.toObject(),
      userId: {
        email: student.userId.email,
        firstName: student.userId.firstName,
        lastName: student.userId.lastName,
        contactNumber: student.userId.contactNumber,
        address: student.userId.address
      }
    };

    await Archive.create({
      entityType: 'student',
      entityId: student._id,
      data: archiveData,
      deletedBy: req.user?.id
    });

    await User.findByIdAndDelete(student.userId._id);
    await Grade.deleteMany({ studentId: student._id });
    await Attendance.deleteMany({ studentId: student._id });
    await Student.findByIdAndDelete(req.params.id);

    res.json({ message: 'Student archived successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
