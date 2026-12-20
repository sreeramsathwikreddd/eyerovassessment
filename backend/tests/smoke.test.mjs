import assert from 'node:assert/strict';
import { io as connect } from 'socket.io-client';

const base = process.env.SMOKE_BASE_URL || 'http://localhost:3000';
const email = process.env.OPERATOR_EMAIL || 'operator@eyerov.com';
const password = process.env.OPERATOR_PASSWORD || 'demo-operator-password-change-me';
const result = await fetch(`${base}/api/health`);
assert.equal(result.status, 200, 'health endpoint is ready');
const health = await result.json();
assert.equal(health.status, 'ok');

const rejected = await fetch(`${base}/api/equipment`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Unauthorized', type: 'ROV', status: 'available' }) });
assert.equal(rejected.status, 401, 'write routes require auth');
const loginResponse = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
assert.equal(loginResponse.status, 200, 'seeded operator can sign in');
const { token } = await loginResponse.json();
const authHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
const me = await fetch(`${base}/api/auth/me`, { headers: authHeaders });
assert.equal(me.status, 200, 'valid token identifies operator');

const one = connect(base, { reconnection: false });
const two = connect(base, { reconnection: false });
await Promise.all([new Promise(resolve => one.on('connect', resolve)), new Promise(resolve => two.on('connect', resolve))]);
const events1 = [], events2 = [];
for (const event of ['equipment:created', 'equipment:updated', 'equipment:deleted']) {
  one.on(event, payload => events1.push([event, payload]));
  two.on(event, payload => events2.push([event, payload]));
}
const snapshot = new Promise(resolve => one.once('equipment:snapshot', resolve));
one.emit('equipment:resync');
assert.ok(Array.isArray(await snapshot), 'reconnect resync sends authoritative snapshot');

let response = await fetch(`${base}/api/equipment`, { method: 'POST', headers: authHeaders, body: JSON.stringify({ name: `Smoke ROV ${Date.now()}`, type: 'ROV', status: 'available' }) });
assert.equal(response.status, 201, 'create works');
let { equipment } = await response.json();
await waitFor(() => events1.some(([name, payload]) => name === 'equipment:created' && payload.id === equipment.id));
await waitFor(() => events2.some(([name, payload]) => name === 'equipment:created' && payload.id === equipment.id));
response = await fetch(`${base}/api/equipment/${equipment.id}`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ name: equipment.name, type: 'Survey ROV', status: 'deployed' }) });
assert.equal(response.status, 200, 'edit works');
equipment = (await response.json()).equipment;
await waitFor(() => events2.some(([name, payload]) => name === 'equipment:updated' && payload.id === equipment.id && payload.status === 'deployed'));
response = await fetch(`${base}/api/equipment/${equipment.id}/status`, { method: 'PATCH', headers: authHeaders, body: JSON.stringify({ status: 'maintenance' }) });
assert.equal(response.status, 200, 'status update works');
const invalid = await fetch(`${base}/api/equipment/${equipment.id}/status`, { method: 'PATCH', headers: authHeaders, body: JSON.stringify({ status: 'underwater' }) });
assert.equal(invalid.status, 400, 'invalid status rejected');
response = await fetch(`${base}/api/equipment/${equipment.id}`, { method: 'DELETE', headers: authHeaders });
assert.equal(response.status, 204, 'delete works');
await waitFor(() => events1.some(([name, payload]) => name === 'equipment:deleted' && payload.id === equipment.id));
await waitFor(() => events2.some(([name, payload]) => name === 'equipment:deleted' && payload.id === equipment.id));
one.disconnect(); two.disconnect();
console.log('Smoke checks passed: health, auth, validation, CRUD, reconnect snapshot, and two-client WebSocket sync.');

async function waitFor(predicate, timeout = 3000) {
  const start = Date.now();
  while (!predicate()) {
    if (Date.now() - start > timeout) throw new Error('Timed out waiting for live equipment event');
    await new Promise(resolve => setTimeout(resolve, 20));
  }
}
