import { describe, it, expect, beforeEach } from 'vitest';
import { api } from './helpers/api.js';
import { resetDb } from './helpers/db.js';

const validMessage = {
  name: 'Ada',
  email: 'ada@example.com',
  message: 'Do you cater on weekends?',
};

describe('POST /api/contact', () => {
  beforeEach(async () => {
    await resetDb();
  });

  it('stores a valid message', async () => {
    const res = await api.post('/api/contact').send(validMessage).expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe('Ada');
    expect(res.body.data.email).toBe('ada@example.com');
    expect(res.body.data).not.toHaveProperty('message'); // message body is not echoed back
  });

  it('rejects an invalid email', async () => {
    const res = await api
      .post('/api/contact')
      .send({ ...validMessage, email: 'not-an-email' })
      .expect(400);
    expect(res.body.error.message).toBe('Validation failed');
    expect(res.body.error.details.fieldErrors.email).toBeTruthy();
  });

  it('rejects a message that is too short', async () => {
    const res = await api
      .post('/api/contact')
      .send({ ...validMessage, message: 'hi' })
      .expect(400);
    expect(res.body.error.details.fieldErrors.message).toBeTruthy();
  });

  it('rejects a missing name', async () => {
    const res = await api
      .post('/api/contact')
      .send({ email: validMessage.email, message: validMessage.message })
      .expect(400);
    expect(res.body.error.details.fieldErrors.name).toBeTruthy();
  });
});
