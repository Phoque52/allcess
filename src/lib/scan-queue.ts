import { envPositiveInt } from "@/lib/env";

/**
 * A minimal in-process, concurrency-limited job queue. This is intentionally
 * not a durable queue: it lives in this Node process's memory, so a restart
 * drops anything queued (though a scan already marked RUNNING can be
 * inspected and re-run manually). That's fine for a single always-on server
 * process. It will NOT be enough once there's more than one server instance,
 * or if this ever runs on a serverless platform that kills the process right
 * after the HTTP response is sent — at that point this should be replaced
 * with a durable queue (e.g. BullMQ + Redis, or a hosted queue).
 */
type Task = () => Promise<void>;

class ScanQueue {
  private running = 0;
  private queue: Task[] = [];

  constructor(private readonly concurrency: number) {}

  enqueue(task: Task): void {
    this.queue.push(task);
    this.tryStartNext();
  }

  private tryStartNext(): void {
    if (this.running >= this.concurrency) return;
    const task = this.queue.shift();
    if (!task) return;

    this.running++;
    task()
      .catch((err) => {
        console.error("Unhandled error in scan queue task", err);
      })
      .finally(() => {
        this.running--;
        this.tryStartNext();
      });
  }
}

const globalForQueue = globalThis as unknown as { scanQueue?: ScanQueue };

export const scanQueue =
  globalForQueue.scanQueue ?? new ScanQueue(envPositiveInt(process.env.SCAN_CONCURRENCY, 2));

if (process.env.NODE_ENV !== "production") {
  globalForQueue.scanQueue = scanQueue;
}
