// Binary max-heap Priority Queue.
// JS equivalent of: priority_queue<Task, vector<Task>, Compare>
// Higher `priority` value = more important = comes out first.

class PriorityQueue {
  constructor() {
    this.heap = [];
  }

  size() {
    return this.heap.length;
  }

  isEmpty() {
    return this.heap.length === 0;
  }

  peek() {
    return this.isEmpty() ? null : this.heap[0];
  }

  push(task) {
    this.heap.push(task);
    this._bubbleUp(this.heap.length - 1);
  }

  pop() {
    if (this.isEmpty()) return null;
    const top = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this._bubbleDown(0);
    }
    return top;
  }

  toArray() {
    // Returns a priority-sorted snapshot without mutating the heap.
    return [...this.heap].sort((a, b) => b.priority - a.priority);
  }

  // Removes the first element matching `predicate` and re-heapifies around it.
  // Needed so a user can complete/defer a task that isn't necessarily the top
  // of the heap, while keeping the rest of the heap valid.
  remove(predicate) {
    const idx = this.heap.findIndex(predicate);
    if (idx === -1) return null;

    const removed = this.heap[idx];
    const last = this.heap.pop();

    if (idx < this.heap.length) {
      this.heap[idx] = last;
      this._bubbleUp(idx);
      this._bubbleDown(idx);
    }

    return removed;
  }

  _bubbleUp(index) {
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (this.heap[parent].priority >= this.heap[index].priority) break;
      [this.heap[parent], this.heap[index]] = [this.heap[index], this.heap[parent]];
      index = parent;
    }
  }

  _bubbleDown(index) {
    const n = this.heap.length;
    while (true) {
      let largest = index;
      const left = 2 * index + 1;
      const right = 2 * index + 2;

      if (left < n && this.heap[left].priority > this.heap[largest].priority) largest = left;
      if (right < n && this.heap[right].priority > this.heap[largest].priority) largest = right;

      if (largest === index) break;
      [this.heap[index], this.heap[largest]] = [this.heap[largest], this.heap[index]];
      index = largest;
    }
  }
}

module.exports = PriorityQueue;
