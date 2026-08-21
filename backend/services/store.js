// DEPRECATED as of Step 4: task/schedule/analytics controllers now persist
// via MongoDB (see models/Task.js) instead of this in-memory store. Left here
// for reference / rollback only — nothing currently imports it.

const PriorityQueue = require("./dsa/PriorityQueue");
const TaskStack = require("./dsa/TaskStack");
const TaskQueue = require("./dsa/TaskQueue");

const pendingQueue = new PriorityQueue(); // heap
const completedStack = new TaskStack(); // stack
const laterQueue = new TaskQueue(); // queue

let nextId = 1;
function generateId() {
  return String(nextId++);
}

module.exports = { pendingQueue, completedStack, laterQueue, generateId };
