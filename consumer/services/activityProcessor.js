const Activity = require('../models/activityModel');

const processActivity = async (event) => {
  try {
    const activity = new Activity({
      id: event.id || require('crypto').randomUUID(),
      userId: event.userId,
      eventType: event.eventType,
      timestamp: new Date(event.timestamp),
      payload: event.payload,
      processedAt: new Date()
    });

    await activity.save();
    console.log('Activity saved to database');
  } catch (error) {
    console.error('Error saving activity:', error);
    throw error;
  }
};

module.exports = { processActivity };