const { processActivity } = require('../services/activityProcessor');
const Activity = require('../models/activityModel');

jest.mock('../models/activityModel');

describe('processActivity', () => {
  it('should save activity to database', async () => {
    const event = {
      userId: 'user123',
      eventType: 'login',
      timestamp: '2023-01-01T00:00:00.000Z',
      payload: { someData: 'value' }
    };

    Activity.mockImplementation(() => ({
      save: jest.fn().mockResolvedValue()
    }));

    await processActivity(event);

    expect(Activity).toHaveBeenCalledWith({
      id: expect.any(String),
      userId: 'user123',
      eventType: 'login',
      timestamp: new Date('2023-01-01T00:00:00.000Z'),
      payload: { someData: 'value' },
      processedAt: expect.any(Date)
    });
  });

  it('should throw error if save fails', async () => {
    const event = {
      userId: 'user123',
      eventType: 'login',
      timestamp: '2023-01-01T00:00:00.000Z',
      payload: { someData: 'value' }
    };

    Activity.mockImplementation(() => ({
      save: jest.fn().mockRejectedValue(new Error('DB error'))
    }));

    await expect(processActivity(event)).rejects.toThrow('DB error');
  });
});