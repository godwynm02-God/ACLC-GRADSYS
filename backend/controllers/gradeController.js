const { Grade, Student, Subject, Teacher } = require('../models');

const calculateAverage = (prelim, midterm, final) => {
  if (prelim && midterm && final) {
    return ((parseFloat(prelim) + parseFloat(midterm) + parseFloat(final)) / 3).toFixed(2);
  }
  return null;
};

const calculateLetterGrade = (average) => {
  if (!average) return null;
  const avg = parseFloat(average);
  if (avg >= 95) return 'A';
  if (avg >= 90) return 'B+';
  if (avg >= 85) return 'B';
  if (avg >= 80) return 'C+';
  if (avg >= 75) return 'C';
  if (avg >= 70) return 'D';
  return 'F';
};

exports.createGrade = async (req, res) => {
  try {
    const { studentId, subjectId, teacherId, academicYear, semester, prelim, midterm, final, remarks } = req.body;

    const existingGrade = await Grade.findOne({ studentId, subjectId, academicYear, semester });
    if (existingGrade) {
      return res.status(400).json({ message: 'Grade for this subject already exists for this semester' });
    }

    const average = calculateAverage(prelim, midterm, final);
    const letterGrade = average ? calculateLetterGrade(average) : null;

    const grade = await Grade.create({
      studentId,
      subjectId,
      teacherId,
      academicYear,
      semester,
      prelim,
      midterm,
      final,
      average,
      letterGrade,
      remarks
    });

    res.status(201).json(grade);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getAllGrades = async (req, res) => {
  try {
    const { studentId, subjectId, academicYear, semester, status } = req.query;
    const filter = {};

    if (studentId) filter.studentId = studentId;
    if (subjectId) filter.subjectId = subjectId;
    if (academicYear) filter.academicYear = academicYear;
    if (semester) filter.semester = semester;
    if (status) filter.status = status;

    const grades = await Grade.find(filter)
      .populate('studentId', 'studentId program year section')
      .populate({
        path: 'studentId',
        populate: { path: 'userId', select: 'firstName lastName email' }
      })
      .populate('subjectId', 'code name units')
      .populate('teacherId', 'employeeId')
      .populate({
        path: 'teacherId',
        populate: { path: 'userId', select: 'firstName lastName' }
      })
      .sort({ createdAt: -1 });

    res.json(grades);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getGradeById = async (req, res) => {
  try {
    const grade = await Grade.findById(req.params.id)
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

    if (!grade) {
      return res.status(404).json({ message: 'Grade not found' });
    }

    res.json(grade);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateGrade = async (req, res) => {
  try {
    const { prelim, midterm, final, remarks, status } = req.body;

    const average = calculateAverage(prelim, midterm, final);
    const letterGrade = average ? calculateLetterGrade(average) : null;

    const grade = await Grade.findByIdAndUpdate(
      req.params.id,
      { prelim, midterm, final, average, letterGrade, remarks, status },
      { new: true }
    )
      .populate('studentId', 'studentId program year section')
      .populate({
        path: 'studentId',
        populate: { path: 'userId', select: 'firstName lastName email' }
      })
      .populate('subjectId', 'code name units');

    if (!grade) {
      return res.status(404).json({ message: 'Grade not found' });
    }

    res.json(grade);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.submitGrade = async (req, res) => {
  try {
    const grade = await Grade.findById(req.params.id);
    if (!grade) {
      return res.status(404).json({ message: 'Grade not found' });
    }

    grade.status = 'submitted';
    grade.submittedAt = new Date();
    await grade.save();

    res.json(grade);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteGrade = async (req, res) => {
  try {
    const grade = await Grade.findByIdAndDelete(req.params.id);
    if (!grade) {
      return res.status(404).json({ message: 'Grade not found' });
    }
    res.json({ message: 'Grade deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.bulkCreateGrades = async (req, res) => {
  try {
    const { grades } = req.body;

    const createdGrades = [];
    const errors = [];

    for (const gradeData of grades) {
      try {
        const existingGrade = await Grade.findOne({
          studentId: gradeData.studentId,
          subjectId: gradeData.subjectId,
          academicYear: gradeData.academicYear,
          semester: gradeData.semester
        });

        if (existingGrade) {
          errors.push({ studentId: gradeData.studentId, message: 'Grade already exists' });
          continue;
        }

        const average = calculateAverage(gradeData.prelim, gradeData.midterm, gradeData.final);
        const letterGrade = average ? calculateLetterGrade(average) : null;

        const grade = await Grade.create({
          ...gradeData,
          average,
          letterGrade
        });

        createdGrades.push(grade);
      } catch (err) {
        errors.push({ studentId: gradeData.studentId, message: err.message });
      }
    }

    res.status(201).json({
      message: `Created ${createdGrades.length} grades`,
      createdGrades,
      errors
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
