import { promises as fs } from 'fs';
import path from 'path';

const qaDir = process.cwd();
const contextPath = path.join(qaDir, 'context.json');
const testsDir = path.join(qaDir, 'tests');

async function writeFile(filePath, content) {
  await fs.writeFile(filePath, content, 'utf8');
  console.log(`Created ${path.relative(qaDir, filePath)}`);
}

function generateApiHealthTest() {
  return `import { test } from 'node:test';
import assert from 'node:assert/strict';
import axios from 'axios';

test('API health returns ok', async () => {
  const res = await axios.get('http://localhost:5000/api/health');
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(res.data, { ok: true });
});
`;
}

function generateApiAuthTest() {
  return `import { test } from 'node:test';
import assert from 'node:assert/strict';
import axios from 'axios';

const client = axios.create({ baseURL: 'http://localhost:5000/api', validateStatus: null });

test('rejects invalid login', async () => {
  const res = await client.post('/auth/login', { email: 'bad@test.com', password: 'wrong' });
  assert.strictEqual(res.status, 401);
  assert.ok(res.data.error);
});

test('logs in seeded student account', async () => {
  const res = await client.post('/auth/login', { email: 'student@test.com', password: 'Password123' });
  assert.strictEqual(res.status, 200);
  assert.ok(res.data.token);
  assert.ok(res.data.user);
  assert.strictEqual(res.data.user.email, 'student@test.com');
});

test('register endpoint rejects duplicate email', async () => {
  const res = await client.post('/auth/register', { name: 'Duplicate', email: 'student@test.com', password: 'Password123' });
  assert.ok([400, 409].includes(res.status));
  assert.ok(res.data.error);
});
`;
}

function generateSecurityAuthTest() {
  return `import { test } from 'node:test';
import assert from 'node:assert/strict';
import axios from 'axios';

const client = axios.create({ baseURL: 'http://localhost:5000/api', validateStatus: null });

test('rejects unauthenticated cart access', async () => {
  const res = await client.get('/cart');
  assert.ok([401, 403].includes(res.status));
});

test('rejects unauthenticated order access', async () => {
  const res = await client.get('/orders');
  assert.ok([401, 403].includes(res.status));
});
`;
}

function generateLogicCartTest() {
  return `import { test } from 'node:test';
import assert from 'node:assert/strict';
import axios from 'axios';

const client = axios.create({ baseURL: 'http://localhost:5000/api', validateStatus: null });
let token = null;

test('seeded student login succeeds', async () => {
  const login = await client.post('/auth/login', { email: 'student@test.com', password: 'Password123' });
  assert.strictEqual(login.status, 200);
  assert.ok(login.data.token);
  token = login.data.token;
});

test('cart creation flow works for student', async () => {
  assert.ok(token, 'Login token is required');
  const authClient = axios.create({ baseURL: 'http://localhost:5000/api', headers: { Authorization: \`Bearer \${token}\` }, validateStatus: null });

  const canteens = await authClient.get('/canteens');
  assert.strictEqual(canteens.status, 200);
  assert.ok(Array.isArray(canteens.data));
  const stallId = canteens.data[0]?._id;
  assert.ok(stallId, 'Expected at least one canteen');

  const stallsRes = await authClient.get(\`/canteens/\${stallId}/stalls\`);
  assert.strictEqual(stallsRes.status, 200);
  assert.ok(Array.isArray(stallsRes.data));
  const stall = stallsRes.data[0];
  assert.ok(stall, 'Expected at least one stall');

  const menuRes = await authClient.get(\`/stalls/\${stall._id}/menu\`);
  assert.strictEqual(menuRes.status, 200);
  assert.ok(Array.isArray(menuRes.data.menu));
  const item = menuRes.data.menu.find((m) => m.isAvailable !== false);
  assert.ok(item, 'Expected at least one available item');

  const addRes = await authClient.post('/cart/add', { itemId: item._id, qty: 1 });
  assert.ok([200, 201].includes(addRes.status));
  assert.ok(addRes.data.cart);
});
`;
}

function generateUiSmokeTest() {
  return `import { test, expect } from '@playwright/test';

test('homepage login page loads', async ({ page }) => {
  await page.goto('http://localhost:4173/login');
  await expect(page.locator('form')).toBeVisible();
  await expect(page.locator('input[type="email"]')).toBeVisible();
  await expect(page.locator('input[type="password"]')).toBeVisible();
});
`;
}

async function main() {
  const contextExists = await fs.stat(contextPath).then(() => true).catch(() => false);
  if (!contextExists) {
    console.log('Context file missing, generating context first...');
    await import(path.join(qaDir, 'phase1-context.js'));
  }

  await writeFile(path.join(testsDir, 'api.health.test.js'), generateApiHealthTest());
  await writeFile(path.join(testsDir, 'api.auth.test.js'), generateApiAuthTest());
  await writeFile(path.join(testsDir, 'security.auth.test.js'), generateSecurityAuthTest());
  await writeFile(path.join(testsDir, 'logic.cart.test.js'), generateLogicCartTest());
  await writeFile(path.join(testsDir, 'ui.smoke.test.js'), generateUiSmokeTest());
}

main().catch((error) => {
  console.error('Failed to generate tests:', error);
  process.exit(1);
});
