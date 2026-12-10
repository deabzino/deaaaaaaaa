import app from "./app";
import { loadPersistedGuildState, startDiscordBot, stopDiscordBot } from "./discord/bot";
import { initDatabase, prisma } from "./lib/prisma";
import { pruneProcessedMessages, syncFromDatabase, syncToDatabase } from "./discord/nwordCounter";
import { logger } from "./lib/logger";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const server = process.env.WEBSITE_PREVIEW === "true"
  ? app.listen(port, "127.0.0.1")
  : app.listen(port);
server.once("listening", () => onListening());
server.once("error", (error: Error) => onListening(error));

function onListening(err?: Error): void {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  void (async () => {
    if (process.env.WEBSITE_PREVIEW === "true") {
      logger.info({ port }, "Website preview server listening");
      return;
    }
    try {
      await initDatabase();
      await syncFromDatabase();
      await syncToDatabase();
      await loadPersistedGuildState();
    } catch (error) {
      logger.warn({ err: error }, "Database startup tasks failed; starting Discord with available state");
    }
    logger.info({ port }, "Server listening");
    startDiscordBot();
    void pruneProcessedMessages();
    setInterval(() => void pruneProcessedMessages(), 24 * 60 * 60 * 1000).unref();
  })().catch((error: unknown) => {
    logger.error({ err: error }, "Server startup failed");
    process.exit(1);
  });
}

let shuttingDown = false;
async function shutdown(signal: NodeJS.Signals): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info({ signal }, "Shutting down");
  // Render gives about 30s before force-killing; don't hang forever if something stalls.
  setTimeout(() => process.exit(1), 10_000).unref();
  try {
    await stopDiscordBot();
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await prisma.$disconnect();
  } catch (error) {
    logger.error({ err: error }, "Error during shutdown");
  }
  process.exit(0);
}
process.once("SIGINT", (signal) => void shutdown(signal));
process.once("SIGTERM", (signal) => void shutdown(signal));
