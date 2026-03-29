import { test } from 'node:test';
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
  const authClient = axios.create({ baseURL: 'http://localhost:5000/api', headers: { Authorization: `Bearer ${token}` }, validateStatus: null });

  const canteens = await authClient.get('/canteens');
  assert.strictEqual(canteens.status, 200);
  assert.ok(Array.isArray(canteens.data));
  const stallId = canteens.data[0]?._id;
  assert.ok(stallId, 'Expected at least one canteen');

  const stallsRes = await authClient.get(`/canteens/${stallId}/stalls`);
  assert.strictEqual(stallsRes.status, 200);
  assert.ok(Array.isArray(stallsRes.data));
  const stall = stallsRes.data[0];
  assert.ok(stall, 'Expected at least one stall');

  const menuRes = await authClient.get(`/stalls/${stall._id}/menu`);
  assert.strictEqual(menuRes.status, 200);
  assert.ok(Array.isArray(menuRes.data.menu));
  const item = menuRes.data.menu.find((m) => m.isAvailable !== false);
  assert.ok(item, 'Expected at least one available item');

  const addRes = await authClient.post('/cart/add', { itemId: item._id, qty: 1 });
  assert.ok([200, 201].includes(addRes.status));
  assert.ok(addRes.data.cart);
});
