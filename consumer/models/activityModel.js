const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  eventType: { type: String, required: true },
  timestamp: { type: Date, required: true },
  processedAt: { type: Date, required: true, default: Date.now },
  payload: { type: mongoose.Schema.Types.Mixed, required: true }
});

const Activity = mongoose.model('Activity', activitySchema);

module.exports = Activity;