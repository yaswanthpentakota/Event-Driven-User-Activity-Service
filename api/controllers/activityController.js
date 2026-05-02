const Joi = require('joi');
const { publishToQueue } = require('../services/rabbitmq');

const activitySchema = Joi.object({
  userId: Joi.string().required(),
  eventType: Joi.string().required(),
  timestamp: Joi.string().isoDate().required(),
  payload: Joi.object().required()
});

const createActivity = async (req, res) => {
  try {
    const { error, value } = activitySchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    await publishToQueue('user_activities', JSON.stringify(value));

    res.status(202).json({ message: 'Activity event accepted for processing' });
  } catch (err) {
    console.error('Error creating activity:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { createActivity };