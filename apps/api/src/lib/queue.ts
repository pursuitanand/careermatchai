import { Queue, Worker, type Job } from "bullmq";
import { env } from "../env.js";
import { logger } from "./logger.js";

type JobHandler<TData> = (data: TData) => Promise<void>;
interface EnqueueOptions {
  /** Delay before the job runs. Inline fallback uses setTimeout; BullMQ uses its native `delay` option. */
  delayMs?: number;
}

const redisConnection = env.REDIS_URL ? { url: env.REDIS_URL } : null;

/**
 * Registers a named background job. When REDIS_URL is configured, jobs are
 * pushed onto a real BullMQ/Redis queue and processed by a worker. When it's
 * unset (the local-dev default), enqueue() just runs the handler inline so
 * Redis is never a hard requirement for running the app locally.
 */
export function createJobQueue<TData extends Record<string, unknown>>(
  name: string,
  handler: JobHandler<TData>
): { enqueue: (data: TData, opts?: EnqueueOptions) => Promise<void> } {
  if (!redisConnection) {
    return {
      enqueue: async (data: TData, opts?: EnqueueOptions) => {
        logger.debug({ queue: name }, "REDIS_URL not set — running job inline");
        if (opts?.delayMs && opts.delayMs > 0) {
          setTimeout(() => {
            handler(data).catch((err) => logger.error({ err, queue: name }, "inline delayed job failed"));
          }, opts.delayMs);
        } else {
          await handler(data);
        }
      },
    };
  }

  const queue = new Queue(name, { connection: redisConnection });
  new Worker(
    name,
    async (job: Job) => {
      await handler(job.data as TData);
    },
    { connection: redisConnection }
  );

  return {
    enqueue: async (data: TData, opts?: EnqueueOptions) => {
      await queue.add(name, data, opts?.delayMs ? { delay: opts.delayMs } : undefined);
    },
  };
}
