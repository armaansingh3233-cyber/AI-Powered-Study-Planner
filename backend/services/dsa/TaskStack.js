// JS equivalent of: stack<Task> completedTasks
// LIFO — supports "Undo Last Completed Task".

class TaskStack {
  constructor() {
    this.items = [];
  }

  push(task) {
    this.items.push(task);
  }

  pop() {
    return this.items.length ? this.items.pop() : null;
  }

  peek() {
    return this.items.length ? this.items[this.items.length - 1] : null;
  }

  isEmpty() {
    return this.items.length === 0;
  }

  size() {
    return this.items.length;
  }

  toArray() {
    // Most recently completed first, matching the C++ display loop.
    return [...this.items].reverse();
  }
}

module.exports = TaskStack;
