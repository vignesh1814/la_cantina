import { test } from 'node:test';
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
