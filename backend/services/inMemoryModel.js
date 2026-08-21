// Minimal in-memory stand-in for the Mongoose model API this app relies on:
// find / findOne (with .sort() / .limit() chaining), create, findOneAndDelete,
// deleteOne, and doc.save(). Used automatically when MONGO_URI isn't set —
// see models/*.js. Data lives only in process memory and resets on restart.

const crypto = require("crypto");

function generateId() {
  return crypto.randomBytes(12).toString("hex"); // 24 hex chars, same shape as a Mongo ObjectId
}

function matches(doc, query) {
  return Object.entries(query).every(([key, value]) => String(doc[key]) === String(value));
}

function applySort(docs, sortSpec) {
  const [[field, dir]] = Object.entries(sortSpec);
  return [...docs].sort((a, b) => {
    const av = a[field];
    const bv = b[field];
    if (av < bv) return dir === 1 ? -1 : 1;
    if (av > bv) return dir === 1 ? 1 : -1;
    return 0;
  });
}

class ManyQueryResult {
  constructor(docs) {
    this.docs = docs;
  }
  sort(sortSpec) {
    this.docs = applySort(this.docs, sortSpec);
    return this;
  }
  limit(n) {
    this.docs = this.docs.slice(0, n);
    return this;
  }
  then(resolve, reject) {
    return Promise.resolve(this.docs).then(resolve, reject);
  }
}

class OneQueryResult {
  constructor(docs) {
    this.docs = docs;
  }
  sort(sortSpec) {
    this.docs = applySort(this.docs, sortSpec);
    return this;
  }
  then(resolve, reject) {
    return Promise.resolve(this.docs[0] || null).then(resolve, reject);
  }
}

function createModel(uniqueFields = []) {
  const docs = [];

  function attachInstanceMethods(doc) {
    doc.save = async function save() {
      doc.updatedAt = new Date();
      return doc;
    };
    return doc;
  }

  return {
    async create(data) {
      for (const field of uniqueFields) {
        if (data[field] === undefined) continue;
        const dupe = docs.find((d) => String(d[field]).toLowerCase() === String(data[field]).toLowerCase());
        if (dupe) {
          const err = new Error(`Duplicate value for ${field}`);
          err.code = 11000;
          throw err;
        }
      }
      const doc = { _id: generateId(), createdAt: new Date(), updatedAt: new Date(), ...data };
      attachInstanceMethods(doc);
      docs.push(doc);
      return doc;
    },
    find(query = {}) {
      const matched = docs.filter((d) => matches(d, query)).map(attachInstanceMethods);
      return new ManyQueryResult(matched);
    },
    findOne(query = {}) {
      const matched = docs.filter((d) => matches(d, query)).map(attachInstanceMethods);
      return new OneQueryResult(matched);
    },
    async findOneAndDelete(query = {}) {
      const idx = docs.findIndex((d) => matches(d, query));
      if (idx === -1) return null;
      const [removed] = docs.splice(idx, 1);
      return removed;
    },
    async deleteOne(query = {}) {
      const idx = docs.findIndex((d) => matches(d, query));
      if (idx !== -1) docs.splice(idx, 1);
      return { deletedCount: idx !== -1 ? 1 : 0 };
    },
  };
}

module.exports = createModel;
