const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  subjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true
  },
  teacherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Teacher',
    required: true
  },
  academicYear: {
    type: String,
    required: true
  },
  semester: {
    type: String,
    required: true,
    enum: ['1st', '2nd', 'Summer']
  },
  prelim: {
    type: Number,
    min: 0,
    max: 100
  },
  midterm: {
    type: Number,
    min: 0,
    max: 100
  },
  final: {
    type: Number,
    min: 0,
    max: 100
  },
  average: {
    type: Number,
    min: 0,
    max: 100
  },
  letterGrade: {
    type: String,
    enum: ['A', 'B+', 'B', 'C+', 'C', 'D', 'F', 'INC', 'DROP']
  },
  remarks: {
    type: String
  },
  status: {
    type: String,
    enum: ['draft', 'submitted', 'approved', 'published'],
    default: 'draft'
  },
  submittedAt: {
    type: Date
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { timestamps: true });

gradeSchema.index({ studentId: 1, subjectId: 1, academicYear: 1, semester: 1 }, { unique: true });

module.exports = mongoose.model('Grade', gradeSchema);
