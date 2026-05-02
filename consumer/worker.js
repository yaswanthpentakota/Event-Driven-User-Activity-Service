const amqp = require('amqplib');
const { processActivity } = require('./services/activityProcessor');
const { connectDB } = require('./db');

const QUEUE = 'user_activities';

const connectWithRetry = async (retries = 5, delay = 5000) => {
  for (let i = 0; i < retries; i++) {
    try {
      const connection = await amqp.connect(process.env.RABBITMQ_URL);
      const channel = await connection.createChannel();
      await channel.assertQueue(QUEUE, { durable: true });
      console.log('Connected to RabbitMQ and queue asserted');

      channel.consume(QUEUE, async (msg) => {
        if (msg) {
          try {
            const event = JSON.parse(msg.content.toString());
            await processActivity(event);
            channel.ack(msg);
            console.log('Message processed and acknowledged');
          } catch (error) {
            console.error('Error processing message:', error);
            channel.nack(msg, false, true); // requeue
          }
        }
      });

      return;
    } catch (error) {
      console.error(`Connection attempt ${i + 1} failed:`, error);
      if (i < retries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  throw new Error('Failed to connect to RabbitMQ after retries');
};

const startWorker = async () => {
  try {
    await connectDB();
    await connectWithRetry();
    console.log('Consumer worker started');
  } catch (error) {
    console.error('Failed to start worker:', error);
    process.exit(1);
  }
};

startWorker();