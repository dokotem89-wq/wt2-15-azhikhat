const http = require('http');
const fs = require('fs/promises');
const path = require('path');
const { calculateOrder } = require('./lib/calculator');
const { validateInput } = require('./lib/validate');
const { readHistory, addToHistory, clearHistory } = require('./lib/storage');
const { sendHtml, sendJson, readBody, parseQuery } = require('./lib/http-utils');

const PORT = process.env.PORT || 3000;
const routes = new Map();

routes.set('GET /', async (req, res) => {
  const html = await fs.readFile(path.join(__dirname, 'public', 'index.html'), 'utf-8');
  sendHtml(res, 200, html);
});

routes.set('GET /style.css', async (req, res) => {
  const css = await fs.readFile(path.join(__dirname, 'public', 'style.css'), 'utf-8');
  res.writeHead(200, { 'Content-Type': 'text/css' });
  res.end(css);
});

routes.set('GET /about', (req, res) => {
  sendHtml(res, 200, `<h1>About</h1><p>Student: Azhikhat Nurai</p><p>ID: 252989</p><p>Variant: 15</p><p>Domain: Restaurant and Food Delivery</p>`);
});

routes.set('POST /calculate', async (req, res) => {
  try {
    const rawBody = await readBody(req);
    const body = Object.fromEntries(new URLSearchParams(rawBody));
    const validation = validateInput(body);
    
    if (!validation.ok) {
      let formHtml = await fs.readFile(path.join(__dirname, 'public', 'index.html'), 'utf-8');
      Object.keys(validation.errors).forEach(k => {
        formHtml = formHtml.replace(`name="${k}"`, `name="${k}" value="${body[k] || ''}"`);
      });
      const errHtml = `<div class="error">${Object.values(validation.errors).join('<br>')}</div>`;
      formHtml = formHtml.replace('<form action="/calculate" method="POST">', `<form action="/calculate" method="POST">${errHtml}`);
      return sendHtml(res, 400, formHtml);
    }

    const result = calculateOrder(validation.values);
    await addToHistory(validation.values, result);
    
    const badgeClass = result.category.split(' ')[0];
    const resultHtml = `
      <!DOCTYPE html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/style.css"></head><body>
      <div class="container">
        <h1>Order Result</h1>
        <div class="result-box">
          <div class="result-row"><span>Subtotal:</span> <span>${validation.values.subtotal} KZT</span></div>
          <div class="result-row"><span>Delivery:</span> <span>${result.deliveryFee} KZT</span></div>
          <div class="result-row"><span>Discount:</span> <span>-${result.discount} KZT</span></div>
          <div class="result-row"><span>Tip:</span> <span>${result.tip} KZT</span></div>
          <div class="result-row total"><span>Total:</span> <span>${result.total} KZT</span></div>
        </div>
        <p>Status: <span class="badge ${badgeClass}">${result.category}</span></p>
        <a href="/">Calculate again</a> | <a href="/api/history">History API</a>
      </div>
      <footer><p>Azhikhat Nurai | 252989</p></footer>
      </body></html>
    `;
    sendHtml(res, 200, resultHtml);
  } catch (err) {
    console.error("!!! ОШИБКА НА СЕРВЕРЕ:", err); // Теперь мы увидим причину в терминале
    if (err.message === 'PayloadTooLarge') {
      return sendHtml(res, 413, '<h1>413 Payload Too Large</h1>');
    }
    sendHtml(res, 500, '<h1>500 Internal Server Error</h1>');
  }
});

routes.set('GET /api/calculate', async (req, res) => {
  const query = parseQuery(req.url.split('?')[1] || '');
  const validation = validateInput(query);
  if (!validation.ok) {
    return sendJson(res, 400, { error: 'ValidationError', details: validation.errors });
  }
  const result = calculateOrder(validation.values);
  await addToHistory(validation.values, result);
  sendJson(res, 200, {
    input: validation.values,
    result,
    calculatedAt: new Date().toISOString()
  });
});

routes.set('GET /api/history', async (req, res) => {
  const query = parseQuery(req.url.split('?')[1] || '');
  let limit = 20;
  if (query.limit) {
    limit = Number(query.limit);
    if (isNaN(limit) || limit < 1 || limit > 100) {
      return sendJson(res, 400, { error: 'ValidationError', details: { limit: 'Must be 1-100' } });
    }
  }
  try {
    const history = await readHistory();
    const reversed = history.reverse().slice(0, limit);
    sendJson(res, 200, reversed);
  } catch (err) {
    sendJson(res, 500, { error: 'InternalServerError' });
  }
});

routes.set('DELETE /api/history', async (req, res) => {
  await clearHistory();
  res.writeHead(204);
  res.end();
});

routes.set('GET /api/history.csv', async (req, res) => {
  try {
    const history = await readHistory();
    let csv = 'id,input_subtotal,deliveryFee,total,createdAt\n';
    history.forEach(item => {
      csv += `${item.id},${item.input.subtotal},${item.result.deliveryFee},${item.result.total},${item.createdAt}\n`;
    });
    res.writeHead(200, { 
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="history.csv"'
    });
    res.end(csv);
  } catch (err) {
    sendJson(res, 500, { error: 'InternalServerError' });
  }
});

const server = http.createServer(async (req, res) => {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.url} ${res.statusCode} ${Date.now() - start}ms`);
  });

  const urlObj = new URL(req.url, 'http://localhost');
  const routeKey = `${req.method} ${urlObj.pathname}`;

  if (routes.has(routeKey)) {
    try {
      await routes.get(routeKey)(req, res);
    } catch (err) {
      console.error("!!! ОШИБКА МАРШРУТИЗАЦИИ:", err);
      sendJson(res, 500, { error: 'InternalServerError' });
    }
  } else {
    const pathExists = Array.from(routes.keys()).some(k => k.endsWith(urlObj.pathname));
    if (pathExists) {
      const allowed = Array.from(routes.keys()).filter(k => k.endsWith(urlObj.pathname)).map(k => k.split(' ')[0]);
      res.writeHead(405, { 'Allow': allowed.join(', ') });
      return res.end();
    }

    if (urlObj.pathname.startsWith('/api/')) {
      sendJson(res, 404, { error: 'NotFound' });
    } else {
      sendHtml(res, 404, '<h1>404 Not Found</h1>');
    }
  }
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});