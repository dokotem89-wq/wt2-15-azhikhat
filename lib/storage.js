const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const filePath = path.join(__dirname, '..', 'data', 'history.json');
let writeQueue = Promise.resolve();

async function ensureFile() {
  try {
    await fs.access(path.dirname(filePath));
  } catch {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
  }
  try {
    await fs.access(filePath);
  } catch {
    await fs.writeFile(filePath, '[]', 'utf-8');
  }
}

async function readHistory() {
  await ensureFile();
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    throw new Error('Could not read history');
  }
}

function addToHistory(input, result) {
  writeQueue = writeQueue.then(async () => {
    const history = await readHistory();
    const record = {
      id: crypto.randomUUID(),
      input,
      result,
      createdAt: new Date().toISOString()
    };
    history.push(record);
    await fs.writeFile(filePath, JSON.stringify(history, null, 2), 'utf-8');
    return record;
  }).catch((err) => {
    console.error('Failed to save history:', err);
  });
  return writeQueue;
}

async function clearHistory() {
  writeQueue = writeQueue.then(async () => {
    await fs.writeFile(filePath, '[]', 'utf-8');
  });
  return writeQueue;
}

module.exports = { readHistory, addToHistory, clearHistory };