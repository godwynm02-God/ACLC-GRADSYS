const { Subject, Teacher, Grade, Archive } = require('../models');

exports.createSubject = async (req, res) => {
  try {
    const { code, name, description, units, program, year, semester, teacherId, schedule, maxStudents } = req.body;

    const existingSubject = await Subject.findOne({ code });
    if (existingSubject) {
      return res.status(400).json({ message: 'Subject code already exists' });
    }

    const subject = await Subject.create({
      code,
      name,
      description,
      units,
      program,
      year,
      semester,
      teacherId,
      schedule,
      maxStudents: maxStudents || 50
    });

    if (teacherId) {
      await Teacher.findByIdAndUpdate(teacherId, {
        $addToSet: { subjects: subject._id }
      });
    }

    const populatedSubject = await Subject.findById(subject._id).populate('teacherId', 'firstName lastName employeeId');

    res.status(201).json(populatedSubject);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getAllSubjects = async (req, res) => {
  try {
    const { program, year, semester, status, teacherId } = req.query;
    const filter = {};

    if (program) filter.program = program;
    if (year) filter.year = parseInt(year);
    if (semester) filter.semester = semester;
    if (status) filter.status = status;
    if (teacherId) filter.teacherId = teacherId;

    const subjects = await Subject.find(filter)
      .populate('teacherId', 'firstName lastName employeeId')
      .sort({ createdAt: -1 });

    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getSubjectById = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id)
      .populate('teacherId', 'firstName lastName employeeId department');

    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    res.json(subject);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateSubject = async (req, res) => {
  try {
    const { code, name, description, units, program, year, semester, teacherId, schedule, maxStudents, status } = req.body;

    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    if (teacherId && teacherId !== subject.teacherId?.toString()) {
      if (subject.teacherId) {
        await Teacher.findByIdAndUpdate(subject.teacherId, {
          $pull: { subjects: subject._id }
        });
      }
      await Teacher.findByIdAndUpdate(teacherId, {
        $addToSet: { subjects: subject._id }
      });
    }

    const updatedSubject = await Subject.findByIdAndUpdate(
      req.params.id,
      { code, name, description, units, program, year, semester, teacherId, schedule, maxStudents, status },
      { new: true }
    ).populate('teacherId', 'firstName lastName employeeId');

    res.json(updatedSubject);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteSubject = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    await Archive.create({
      entityType: 'subject',
      entityId: subject._id,
      data: subject.toObject(),
      deletedBy: req.user?.id
    });

    if (subject.teacherId) {
      await Teacher.findByIdAndUpdate(subject.teacherId, {
        $pull: { subjects: subject._id }
      });
    }

    await Subject.findByIdAndDelete(req.params.id);
    res.json({ message: 'Subject archived successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getSubjectGrades = async (req, res) => {
  try {
    const { academicYear, semester } = req.query;
    const filter = { subjectId: req.params.id };
    if (academicYear) filter.academicYear = academicYear;
    if (semester) filter.semester = semester;

    const grades = await Grade.find(filter)
      .populate({
        path: 'studentId',
        populate: {
          path: 'userId',
          select: 'firstName lastName email'
        },
        select: 'studentId program year section'
      })
      .sort({ createdAt: -1 });

    res.json(grades);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
