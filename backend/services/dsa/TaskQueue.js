// JS equivalent of: queue<Task> attemptLater
// FIFO — holds tasks deferred by the user, ready to be re-fed into the PriorityQueue.

class TaskQueue {
  constructor() {
    this.items = [];
  }

  enqueue(task) {
    this.items.push(task);
  }

  dequeue() {
    return this.items.length ? this.items.shift() : null;
  }

  front() {
    return this.items.length ? this.items[0] : null;
  }

  isEmpty() {
    return this.items.length === 0;
  }

  size() {
    return this.items.length;
  }

  toArray() {
    return [...this.items];
  }
}

module.exports = TaskQueue;
