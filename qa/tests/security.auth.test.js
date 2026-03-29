import { test } from 'node:test';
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
