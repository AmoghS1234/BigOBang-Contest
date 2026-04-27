/**
 * In-memory concurrency limiter using an async semaphore pattern.
 * Caps the number of verification tasks running simultaneously
 * so that CPU-intensive work doesn't spike under load.
 */

class ConcurrencyQueue {
  constructor(maxConcurrent = 6, maxQueueSize = 500) {
    this.maxConcurrent = maxConcurrent;
    this.maxQueueSize = maxQueueSize;
    this.running = 0;
    this.waiting = [];
  }

  /**
   * Enqueue a task (async function). Returns a promise that resolves
   * with the task's return value once it finishes executing.
   * If the pool is full, it rejects immediately with QUEUE_FULL.
   */
  enqueue(task) {
    return new Promise((resolve, reject) => {
      if (this.waiting.length >= this.maxQueueSize) {
        return reject(new Error('QUEUE_FULL'));
      }

      const run = async () => {
        this.running++;
        try {
          const result = await task();
          resolve(result);
        } catch (err) {
          reject(err);
        } finally {
          this.running--;
          this._dequeue();
        }
      };

      if (this.running < this.maxConcurrent) {
        run();
      } else {
        this.waiting.push(run);
      }
    });
  }

  /** Pull the next waiting task when a slot frees up. */
  _dequeue() {
    if (this.waiting.length > 0 && this.running < this.maxConcurrent) {
      const next = this.waiting.shift();
      next();
    }
  }

  /** Current queue stats for monitoring. */
  stats() {
    return {
      running: this.running,
      waiting: this.waiting.length,
      maxConcurrent: this.maxConcurrent,
      maxQueueSize: this.maxQueueSize
    };
  }
}

module.exports = { ConcurrencyQueue };
