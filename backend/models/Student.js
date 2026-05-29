const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  studentId: {
    type: String,
    required: true,
    unique: true
  },
  program: {
    type: String,
    required: true,
    enum: ['BSIT', 'BSBA', 'BSA', 'BSCRIM', 'BSED', 'BEED', 'AB']
  },
  year: {
    type: Number,
    required: true,
    enum: [1, 2, 3, 4]
  },
  section: {
    type: String,
    required: true
  },
  enrollmentDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'graduated', 'dropped'],
    default: 'active'
  }
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);
