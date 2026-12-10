import amqplib from "amqplib";

export const EMAIL_QUEUE = "email_queue";
let connection;
let channel;

const getChannel = async () => {
  if (channel) return channel;
  if (!process.env.RABBITMQ_URL) throw new Error("RABBITMQ_URL is not configured");

  try {
    connection = await amqplib.connect(process.env.RABBITMQ_URL);
    channel = await connection.createConfirmChannel();
    await channel.assertQueue(EMAIL_QUEUE, { durable: true });
    connection.once("close", () => {
      connection = undefined;
      channel = undefined;
    });
    connection.on("error", (error) => {
      console.error("Auth RabbitMQ connection error:", error.message);
    });
    return channel;
  } catch (error) {
    channel = undefined;
    if (connection) await connection.close().catch(() => {});
    connection = undefined;
    throw error;
  }
};

export const publishEmailJob = async (job) => {
  const activeChannel = await getChannel();
  await new Promise((resolve, reject) => {
    activeChannel.sendToQueue(
      EMAIL_QUEUE,
      Buffer.from(JSON.stringify(job)),
      {
        persistent: true,
        contentType: "application/json",
        messageId: job.id,
        priority: Number(job.priority) || 1,
      },
      (error) => (error ? reject(error) : resolve()),
    );
  });
};

export const closeAuthQueue = async () => {
  const activeChannel = channel;
  const activeConnection = connection;
  channel = undefined;
  connection = undefined;
  if (activeChannel) await activeChannel.close();
  if (activeConnection) await activeConnection.close();
};
