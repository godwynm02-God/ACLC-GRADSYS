const mongoose = require('mongoose');

const archiveSchema = new mongoose.Schema({
  entityType: {
    type: String,
    required: true,
    enum: ['student', 'teacher', 'subject']
  },
  entityId: {
    type: String,
    required: true
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  deletedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  deletedAt: {
    type: Date,
    default: Date.now
  },
  restoreReason: String
}, { timestamps: true });

archiveSchema.index({ entityType: 1, entityId: 1 });

module.exports = mongoose.model('Archive', archiveSchema);