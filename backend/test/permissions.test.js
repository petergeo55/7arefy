'use strict';
// Needs a migrated, empty PostgreSQL database (DB_* and JWT_SECRET in the environment): npm run migrate && npm test
const test = require('node:test');
const assert = require('node:assert');
const { server } = require('../src/server');
const { sequelize, Booking, Conversation, WorkerProfile } = require('../models');

let base;
const http = async (method, path, token, body) => {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { code: res.status, ...(await res.json()) };
};
const users = {};

test.before(async () => {
  if (!server.listening) await new Promise((r) => server.once('listening', r));
  base = `http://localhost:${server.address().port}/api`;
  for (const [name, role] of [['customer', 'customer'], ['worker', 'worker'], ['stranger', 'customer']]) {
    const res = await http('POST', '/auth/register', null, { name, role, email: `${name}-${Date.now()}@example.com`, password: 'Password123' });
    users[name] = { id: res.data.user.id, token: res.data.token };
  }
});
test.after(async () => { server.closeAllConnections(); server.close(); await sequelize.close(); });

const setStatus = (id, who, status) => http('PATCH', `/bookings/${id}/status`, users[who].token, { status });

test('only the worker moves a booking forward, then one review updates the rating', async () => {
  const { data } = await http('POST', '/bookings', users.customer.token,
    { worker_id: users.worker.id, scheduled_at: new Date().toISOString(), address: 'Cairo' });
  const { id } = data.booking;

  assert.equal((await setStatus(id, 'stranger', 'cancelled')).code, 403);
  assert.equal((await setStatus(id, 'customer', 'accepted')).code, 403);
  for (const status of ['accepted', 'in_progress', 'completed']) assert.equal((await setStatus(id, 'worker', status)).code, 200);
  assert.equal((await Booking.findByPk(id)).status, 'completed');

  const review = { booking_id: id, rating: 4 };
  assert.equal((await http('POST', '/reviews', users.customer.token, review)).code, 201);
  assert.equal((await http('POST', '/reviews', users.customer.token, review)).code, 409);
  const profile = await WorkerProfile.findOne({ where: { user_id: users.worker.id } });
  assert.deepEqual([Number(profile.avg_rating), profile.total_reviews], [4, 1]);
  assert.equal((await http('GET', `/reviews/worker/${users.worker.id}`)).data.reviews.length, 1); // public
});

test('a customer can cancel their own booking', async () => {
  const { data } = await http('POST', '/bookings', users.customer.token,
    { worker_id: users.worker.id, scheduled_at: new Date().toISOString(), address: 'Cairo' });
  assert.equal((await setStatus(data.booking.id, 'customer', 'cancelled')).code, 200);
});

test('only participants can read a conversation', async () => {
  const conversation = await Conversation.create({ customer_id: users.customer.id, worker_id: users.worker.id });
  const read = (who) => http('GET', `/chat/conversations/${conversation.id}/messages`, users[who].token);
  assert.equal((await read('customer')).code, 200);
  assert.equal((await read('worker')).code, 200);
  assert.equal((await read('stranger')).code, 404);
});
