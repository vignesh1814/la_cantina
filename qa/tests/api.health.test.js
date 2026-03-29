import { test } from 'node:test';
import assert from 'node:assert/strict';
import axios from 'axios';

test('API health returns ok', async () => {
  const res = await axios.get('http://localhost:5000/api/health');
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(res.data, { ok: true });
});
