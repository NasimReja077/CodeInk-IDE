import amqplib from "amqplib";
import { deliverEmail } from "../services/email.service.js";

const EMAIL_QUEUE = "email_queue";
const RETRY_QUEUE = "email_queue.retry";
const DEAD_QUEUE = "email_queue.dead";
const MAX_ATTEMPTS = Number(process.env.EMAIL_MAX_ATTEMPTS) || 4;

const publish = (channel, queue, payload) =>
  new Promise((resolve, reject) => {
    channel.sendToQueue(
      queue,
      Buffer.from(JSON.stringify(payload)),
      { persistent: true, contentType: "application/json" },
      (error) => (error ? reject(error) : resolve()),
    );
  });

const deadLetter = async (channel, payload, reason) => {
  await publish(channel, DEAD_QUEUE, {
    ...payload,
    failedAt: new Date().toISOString(),
    failureReason: reason,
  });
};

export const processEmailMessage = async (channel, message) => {
  if (!message) return;
  let job;

  try {
    job = JSON.parse(message.content.toString());
    if (!job || typeof job.id !== "string" || typeof job.to !== "string" || typeof job.type !== "string") {
      throw new Error("Invalid email job");
    }
    await deliverEmail(job);
    channel.ack(message);
  } catch (error) {
    const attempts = Number(job?.attempts || 0) + 1;
    try {
      if (!job || attempts >= MAX_ATTEMPTS) {
        await deadLetter(
          channel,
          job || { raw: message.content.toString() },
          error.message,
        );
      } else {
        await publish(channel, RETRY_QUEUE, { ...job, attempts });
      }
      channel.ack(message);
      console.error("Email job processing failed:", error.message);
    } catch (publishError) {
      console.error("Could not publish email retry/dead letter:", publishError.message);
      channel.nack(message, false, true);
    }
  }
};

export const startEmailWorker = async () => {
  const url = process.env.RABBITMQ_URL;
  if (!url) throw new Error("RABBITMQ_URL is not configured");

  const connection = await amqplib.connect(url);
  const channel = await connection.createConfirmChannel();
  await channel.assertQueue(EMAIL_QUEUE, { durable: true });
  await channel.assertQueue(DEAD_QUEUE, { durable: true });
  await channel.assertQueue(RETRY_QUEUE, {
    durable: true,
    arguments: {
      "x-message-ttl": Number(process.env.EMAIL_RETRY_DELAY_MS) || 10_000,
      "x-dead-letter-exchange": "",
      "x-dead-letter-routing-key": EMAIL_QUEUE,
    },
  });
  await channel.prefetch(Number(process.env.EMAIL_WORKER_CONCURRENCY) || 5);
  await channel.consume(EMAIL_QUEUE, (message) => {
    processEmailMessage(channel, message).catch((error) => {
      console.error("Email worker failed to process a message:", error.message);
    });
  });

  return {
    connection,
    close: async () => {
      await channel.close();
      await connection.close();
    },
  };
};
