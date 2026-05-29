const { Archive, Student, Teacher, Subject, User } = require('../models');

exports.createArchive = async (req, res) => {
  try {
    const { entityType, entityId, data } = req.body;

    const archive = await Archive.create({
      entityType,
      entityId,
      data,
      deletedBy: req.user?.id
    });

    res.status(201).json(archive);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getAllArchived = async (req, res) => {
  try {
    const { entityType } = req.query;
    const filter = {};

    if (entityType) filter.entityType = entityType;

    const archives = await Archive.find(filter)
      .populate('deletedBy', 'firstName lastName email')
      .sort({ deletedAt: -1 });

    res.json(archives);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.restoreArchived = async (req, res) => {
  try {
    const archive = await Archive.findById(req.params.id);
    if (!archive) {
      return res.status(404).json({ message: 'Archive not found' });
    }

    const { entityType, data } = archive;

    if (entityType === 'student') {
      const existingUser = await User.findOne({ email: data.userId.email });
      if (!existingUser) {
        const user = await User.create({
          email: data.userId.email,
          firstName: data.userId.firstName,
          lastName: data.userId.lastName,
          contactNumber: data.userId.contactNumber,
          address: data.userId.address,
          role: 'student'
        });

        const student = await Student.create({
          userId: user._id,
          studentId: data.studentId,
          program: data.program,
          year: data.year,
          section: data.section,
          enrollmentDate: data.enrollmentDate,
          status: data.status
        });

        await Archive.findByIdAndDelete(req.params.id);
        const populatedStudent = await Student.findById(student._id).populate('userId', 'firstName lastName email contactNumber');
        return res.json(populatedStudent);
      }
    } else if (entityType === 'teacher') {
      const existingUser = await User.findOne({ email: data.userId.email });
      if (!existingUser) {
        const user = await User.create({
          email: data.userId.email,
          firstName: data.userId.firstName,
          lastName: data.userId.lastName,
          contactNumber: data.userId.contactNumber,
          address: data.userId.address,
          role: 'teacher'
        });

        const teacher = await Teacher.create({
          userId: user._id,
          employeeId: data.employeeId,
          department: data.department,
          subjects: data.subjects,
          hireDate: data.hireDate,
          status: data.status
        });

        await Archive.findByIdAndDelete(req.params.id);
        const populatedTeacher = await Teacher.findById(teacher._id).populate('userId', 'firstName lastName email contactNumber').populate('subjects');
        return res.json(populatedTeacher);
      }
    } else if (entityType === 'subject') {
      const existingSubject = await Subject.findOne({ code: data.code });
      if (!existingSubject) {
        const subject = await Subject.create({
          code: data.code,
          name: data.name,
          description: data.description,
          units: data.units,
          program: data.program,
          year: data.year,
          semester: data.semester,
          teacherId: data.teacherId,
          schedule: data.schedule,
          maxStudents: data.maxStudents,
          status: data.status
        });

        await Archive.findByIdAndDelete(req.params.id);
        const populatedSubject = await Subject.findById(subject._id).populate('teacherId', 'firstName lastName employeeId');
        return res.json(populatedSubject);
      }
    }

    return res.status(400).json({ message: 'Cannot restore: entity with same identifier already exists' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteArchive = async (req, res) => {
  try {
    const archive = await Archive.findByIdAndDelete(req.params.id);
    if (!archive) {
      return res.status(404).json({ message: 'Archive not found' });
    }
    res.json({ message: 'Archive record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};