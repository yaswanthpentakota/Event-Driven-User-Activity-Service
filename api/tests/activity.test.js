const request = require('supertest');
const express = require('express');
const activityRoutes = require('../routes/activityRoutes');

const app = express();
app.use(express.json());
app.use('/api/v1/activities', activityRoutes);

jest.mock('../services/rabbitmq', () => ({
  publishToQueue: jest.fn()
}));

const { publishToQueue } = require('../services/rabbitmq');

describe('POST /api/v1/activities', () => {
  it('should return 202 for valid payload', async () => {
    const validPayload = {
      userId: 'user123',
      eventType: 'login',
      timestamp: '2023-01-01T00:00:00.000Z',
      payload: { someData: 'value' }
    };

    publishToQueue.mockResolvedValue();

    const response = await request(app)
      .post('/api/v1/activities')
      .send(validPayload);

    expect(response.status).toBe(202);
    expect(response.body.message).toBe('Activity event accepted for processing');
    expect(publishToQueue).toHaveBeenCalledWith('user_activities', JSON.stringify(validPayload));
  });

  it('should return 400 for invalid payload', async () => {
    const invalidPayload = {
      userId: 'user123',
      // missing eventType
      timestamp: '2023-01-01T00:00:00.000Z',
      payload: { someData: 'value' }
    };

    const response = await request(app)
      .post('/api/v1/activities')
      .send(invalidPayload);

    expect(response.status).toBe(400);
    expect(response.body.error).toContain('"eventType" is required');
  });
});