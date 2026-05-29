const { Attendance, Student, Subject, Teacher } = require('../models');

exports.recordAttendance = async (req, res) => {
  try {
    const { studentId, subjectId, teacherId, date, status, timeIn, timeOut, notes } = req.body;

    const existingAttendance = await Attendance.findOne({
      studentId,
      subjectId,
      date: {
        $gte: new Date(date).setHours(0, 0, 0, 0),
        $lt: new Date(date).setHours(23, 59, 59, 999)
      }
    });

    if (existingAttendance) {
      return res.status(400).json({ message: 'Attendance already recorded for this date' });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const attendance = await Attendance.create({
      studentId,
      subjectId,
      teacherId,
      date: date || new Date(),
      status: status || 'present',
      timeIn: timeIn || new Date(),
      timeOut,
      notes,
      recordedBy: req.user.id
    });

    res.status(201).json(attendance);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getAllAttendance = async (req, res) => {
  try {
    const { studentId, subjectId, teacherId, status, startDate, endDate } = req.query;
    const filter = {};

    if (studentId) filter.studentId = studentId;
    if (subjectId) filter.subjectId = subjectId;
    if (teacherId) filter.teacherId = teacherId;
    if (status) filter.status = status;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const attendance = await Attendance.find(filter)
      .populate('studentId', 'studentId program year section')
      .populate({
        path: 'studentId',
        populate: { path: 'userId', select: 'firstName lastName email' }
      })
      .populate('subjectId', 'code name')
      .populate('teacherId', 'employeeId')
      .populate({
        path: 'teacherId',
        populate: { path: 'userId', select: 'firstName lastName' }
      })
      .sort({ date: -1 });

    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getAttendanceById = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id)
      .populate('studentId')
      .populate({
        path: 'studentId',
        populate: { path: 'userId', select: 'firstName lastName email' }
      })
      .populate('subjectId')
      .populate('teacherId')
      .populate({
        path: 'teacherId',
        populate: { path: 'userId', select: 'firstName lastName' }
      });

    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateAttendance = async (req, res) => {
  try {
    const { status, timeIn, timeOut, notes } = req.body;

    const attendance = await Attendance.findByIdAndUpdate(
      req.params.id,
      { status, timeIn, timeOut, notes },
      { new: true }
    )
      .populate('studentId', 'studentId program year section')
      .populate({
        path: 'studentId',
        populate: { path: 'userId', select: 'firstName lastName email' }
      })
      .populate('subjectId', 'code name');

    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getStudentAttendanceSummary = async (req, res) => {
  try {
    const { studentId, subjectId, academicYear } = req.query;
    const filter = { studentId };
    if (subjectId) filter.subjectId = subjectId;
    if (academicYear) {
      const startOfYear = new Date(academicYear, 0, 1);
      const endOfYear = new Date(academicYear, 11, 31);
      filter.date = { $gte: startOfYear, $lte: endOfYear };
    }

    const attendance = await Attendance.find(filter)
      .populate('subjectId', 'code name');

    const summary = {
      present: attendance.filter(a => a.status === 'present').length,
      absent: attendance.filter(a => a.status === 'absent').length,
      late: attendance.filter(a => a.status === 'late').length,
      excused: attendance.filter(a => a.status === 'excused').length,
      total: attendance.length,
      percentage: attendance.length > 0 
        ? ((attendance.filter(a => a.status === 'present').length / attendance.length) * 100).toFixed(2)
        : 0
    };

    res.json({ summary, attendance });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findByIdAndDelete(req.params.id);
    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }
    res.json({ message: 'Attendance deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
