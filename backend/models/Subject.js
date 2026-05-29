const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  name: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  units: {
    type: Number,
    required: true,
    min: 1,
    max: 6
  },
  program: {
    type: String,
    required: true,
    enum: ['BSIT', 'BSBA', 'BSA', 'BSCRIM', 'BSED', 'BEED', 'AB', 'ALL']
  },
  year: {
    type: Number,
    required: true,
    enum: [1, 2, 3, 4]
  },
  semester: {
    type: String,
    enum: ['1st', '2nd', 'Summer'],
    required: true
  },
   teacherId: {
     type: mongoose.Schema.Types.ObjectId,
     ref: 'Teacher',
     required: true
   },
  schedule: {
    day: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', ''],
      default: ''
    },
    startTime: { type: String, default: '' },
    endTime: { type: String, default: '' },
    room: { type: String, default: '' }
  },
  maxStudents: {
    type: Number,
    default: 50
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  }
}, { timestamps: true });

module.exports = mongoose.model('Subject', subjectSchema);
