jest.mock('../config/database', () => ({
  query: jest.fn(),
}));

jest.mock('groq-sdk', () => {
  const completions = { create: jest.fn() };
  const Groq = jest.fn(() => ({ chat: { completions } }));
  globalThis.__groqCompletions = completions;
  return Groq;
});

const request = require('supertest');
const express = require('express');
const { errorHandler } = require('../middleware/errorHandler');

const app = express();
app.use(express.json());

app.use('/api/auth', require('../routes/auth'));
app.use('/api/projects', require('../routes/projects'));
app.use('/api/blog', require('../routes/blog'));
app.use('/api/messages', require('../routes/messages'));
app.use('/api/chat', require('../routes/chat'));
app.use('/api/analytics', require('../routes/analytics'));
app.use('/api/contact-log', require('../routes/contactLog'));
app.use('/api/skills', require('../routes/skills'));
app.use('/api/testimonials', require('../routes/testimonials'));
app.use('/api/settings', require('../routes/settings'));
app.use('/api/upload', require('../routes/upload'));
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use(errorHandler);

const db = require('../config/database');

const mockUser = { id: 'u1', email: 'admin@test.com', name: 'Admin', role: 'admin' };
const mockToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6InUxIiwiZW1haWwiOiJhZG1pbkB0ZXN0LmNvbSIsInJvbGUiOiJhZG1pbiJ9.test';

process.env.JWT_SECRET = 'test-secret';
process.env.UPLOAD_DIR = '/tmp';

const jwt = require('jsonwebtoken');
const validToken = jwt.sign({ id: 'u1', email: 'admin@test.com', role: 'admin' }, process.env.JWT_SECRET);

beforeEach(() => {
  jest.clearAllMocks();
});

describe('GET /api/health', () => {
  it('returns ok status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.timestamp).toBeDefined();
  });
});

describe('GET /api/nonexistent', () => {
  it('returns 404', async () => {
    const res = await request(app).get('/api/nonexistent');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Route not found');
  });
});

describe('POST /api/auth/login', () => {
  it('returns 401 for invalid credentials', async () => {
    db.query.mockResolvedValue({ rows: [] });
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'wrong@test.com', password: 'any' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid credentials');
  });

  it('returns 401 for wrong password', async () => {
    db.query.mockResolvedValue({ rows: [{ id: 'u1', email: 'admin@test.com', password_hash: '$2a$10$invalid' }] });
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@test.com', password: 'wrong' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid credentials');
  });

  it('returns 400 for invalid email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'not-an-email', password: 'test123' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/auth/me', () => {
  it('returns user when authenticated', async () => {
    db.query.mockResolvedValue({ rows: [mockUser] });
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${validToken}`);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe('admin@test.com');
  });

  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('No token provided');
  });

  it('returns 401 with invalid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid-token');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid token');
  });
});

describe('GET /api/projects', () => {
  it('returns paginated projects', async () => {
    db.query.mockResolvedValueOnce({ rows: [{ count: '2' }] });
    db.query.mockResolvedValueOnce({ rows: [{ id: 'p1', title_en: 'Project 1' }, { id: 'p2', title_en: 'Project 2' }] });

    const res = await request(app).get('/api/projects?limit=10&page=1');
    expect(res.status).toBe(200);
    expect(res.body.meta.total).toBe(2);
    expect(res.body.data).toHaveLength(2);
  });

  it('filters by category', async () => {
    db.query.mockResolvedValueOnce({ rows: [{ count: '1' }] });
    db.query.mockResolvedValueOnce({ rows: [{ id: 'p1', title_en: 'AI Project', category: 'ai' }] });

    const res = await request(app).get('/api/projects?category=ai');
    expect(res.status).toBe(200);
    expect(res.body.data[0].category).toBe('ai');
  });
});

describe('GET /api/projects/:slug', () => {
  it('returns project by slug', async () => {
    const mockProject = { id: 'p1', title_en: 'Test', slug: 'test' };
    db.query.mockResolvedValueOnce({ rows: [mockProject] });
    db.query.mockResolvedValueOnce({ rows: [] });

    const res = await request(app).get('/api/projects/test');
    expect(res.status).toBe(200);
    expect(res.body.slug).toBe('test');
  });

  it('returns 404 for missing slug', async () => {
    db.query.mockResolvedValue({ rows: [] });
    const res = await request(app).get('/api/projects/nonexistent');
    expect(res.status).toBe(404);
  });
});

describe('POST /api/projects', () => {
  it('creates project when authenticated', async () => {
    const newProject = { id: 'p1', title_en: 'New', title_ar: 'جديد', slug: 'new' };
    db.query.mockResolvedValue({ rows: [newProject] });

    const res = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ title_en: 'New', title_ar: 'جديد', slug: 'new' });
    expect(res.status).toBe(201);
    expect(res.body.slug).toBe('new');
  });

  it('returns 400 for missing title', async () => {
    const res = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ slug: 'new' });
    expect(res.status).toBe(400);
  });

  it('returns 401 without auth', async () => {
    const res = await request(app)
      .post('/api/projects')
      .send({ title_en: 'New', title_ar: 'جديد', slug: 'new' });
    expect(res.status).toBe(401);
  });
});

describe('PUT /api/projects/:id', () => {
  it('updates project when authenticated', async () => {
    db.query.mockResolvedValue({ rows: [{ id: 'p1', featured: true }] });
    const res = await request(app)
      .put('/api/projects/p1')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ featured: true });
    expect(res.status).toBe(200);
  });

  it('returns 400 for empty update', async () => {
    const res = await request(app)
      .put('/api/projects/p1')
      .set('Authorization', `Bearer ${validToken}`)
      .send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('No fields to update');
  });
});

describe('DELETE /api/projects/:id', () => {
  it('deletes project when authenticated', async () => {
    db.query.mockResolvedValue({ rows: [{ id: 'p1' }] });
    const res = await request(app)
      .delete('/api/projects/p1')
      .set('Authorization', `Bearer ${validToken}`);
    expect(res.status).toBe(200);
  });

  it('returns 404 for missing project', async () => {
    db.query.mockResolvedValue({ rows: [] });
    const res = await request(app)
      .delete('/api/projects/missing')
      .set('Authorization', `Bearer ${validToken}`);
    expect(res.status).toBe(404);
  });
});

describe('PUT /api/projects/reorder/batch', () => {
  it('reorders projects', async () => {
    db.query.mockResolvedValue({ rows: [] });
    const res = await request(app)
      .put('/api/projects/reorder/batch')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ orders: [{ id: 'p1', display_order: 0 }, { id: 'p2', display_order: 1 }] });
    expect(res.status).toBe(200);
    expect(db.query).toHaveBeenCalledTimes(2);
  });
});

describe('GET /api/blog', () => {
  it('returns paginated posts', async () => {
    db.query.mockResolvedValueOnce({ rows: [{ count: '1' }] });
    db.query.mockResolvedValueOnce({ rows: [{ id: 'b1', title_en: 'Post', published: true }] });

    const res = await request(app).get('/api/blog');
    expect(res.status).toBe(200);
    expect(res.body.meta.total).toBe(1);
  });
});

describe('GET /api/blog/:slug', () => {
  it('returns post by slug', async () => {
    db.query.mockResolvedValue({ rows: [{ id: 'b1', slug: 'test-post', content_en: 'hello' }] });
    const res = await request(app).get('/api/blog/test-post');
    expect(res.status).toBe(200);
    expect(res.body.slug).toBe('test-post');
  });
});

describe('POST /api/blog', () => {
  it('creates post when authenticated', async () => {
    db.query.mockResolvedValue({ rows: [{ id: 'b1', title_en: 'Post', published: true }] });
    const res = await request(app)
      .post('/api/blog')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ title_en: 'Post', title_ar: 'منشور', slug: 'post', published: true });
    expect(res.status).toBe(201);
  });
});

describe('PUT /api/blog/:id', () => {
  it('updates post when authenticated', async () => {
    db.query.mockResolvedValue({ rows: [{ id: 'b1', tags: ['test'] }] });
    const res = await request(app)
      .put('/api/blog/b1')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ tags: ['test'] });
    expect(res.status).toBe(200);
  });
});

describe('DELETE /api/blog/:id', () => {
  it('deletes post when authenticated', async () => {
    db.query.mockResolvedValue({ rows: [{ id: 'b1' }] });
    const res = await request(app)
      .delete('/api/blog/b1')
      .set('Authorization', `Bearer ${validToken}`);
    expect(res.status).toBe(200);
  });
});

describe('POST /api/messages', () => {
  it('creates message (public)', async () => {
    db.query.mockResolvedValue({ rows: [{ id: 'm1', name: 'Ahmed', email: 'a@b.com', message: 'Hello world!' }] });
    const res = await request(app)
      .post('/api/messages')
      .send({ name: 'Ahmed', email: 'a@b.com', message: 'Hello world!' });
    expect(res.status).toBe(201);
  });

  it('returns 400 for short message', async () => {
    const res = await request(app)
      .post('/api/messages')
      .send({ name: 'Ahmed', email: 'a@b.com', message: 'Hi' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/messages', () => {
  it('returns messages when authenticated', async () => {
    db.query.mockResolvedValue({ rows: [{ id: 'm1', name: 'Ahmed' }] });
    const res = await request(app)
      .get('/api/messages')
      .set('Authorization', `Bearer ${validToken}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });
});

describe('GET /api/messages/unread/count', () => {
  it('returns unread count', async () => {
    db.query.mockResolvedValue({ rows: [{ count: '5' }] });
    const res = await request(app)
      .get('/api/messages/unread/count')
      .set('Authorization', `Bearer ${validToken}`);
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(5);
  });
});

describe('PUT /api/messages/:id/read', () => {
  it('marks message as read', async () => {
    db.query.mockResolvedValue({ rows: [] });
    const res = await request(app)
      .put('/api/messages/m1/read')
      .set('Authorization', `Bearer ${validToken}`);
    expect(res.status).toBe(200);
  });
});

describe('PUT /api/messages/:id/replied', () => {
  it('marks message as replied', async () => {
    db.query.mockResolvedValue({ rows: [] });
    const res = await request(app)
      .put('/api/messages/m1/replied')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ replied: true });
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Marked as replied');
  });

  it('unmarks message as replied', async () => {
    db.query.mockResolvedValue({ rows: [] });
    const res = await request(app)
      .put('/api/messages/m1/replied')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ replied: false });
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Marked as not replied');
  });

  it('requires authentication', async () => {
    const res = await request(app)
      .put('/api/messages/m1/replied')
      .send({ replied: true });
    expect(res.status).toBe(401);
  });
});

describe('DELETE /api/messages/:id', () => {
  it('deletes message', async () => {
    db.query.mockResolvedValue({ rows: [] });
    const res = await request(app)
      .delete('/api/messages/m1')
      .set('Authorization', `Bearer ${validToken}`);
    expect(res.status).toBe(200);
  });
});

describe('GET /api/contact-log', () => {
  it('returns logs when authenticated', async () => {
    db.query.mockResolvedValue({ rows: [{ id: 'c1', ip_address: '1.2.3.4' }] });
    const res = await request(app)
      .get('/api/contact-log')
      .set('Authorization', `Bearer ${validToken}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/contact-log');
    expect(res.status).toBe(401);
  });
});

describe('DELETE /api/contact-log', () => {
  it('clears the log when authenticated', async () => {
    db.query.mockResolvedValue({ rows: [], rowCount: 7 });
    const res = await request(app)
      .delete('/api/contact-log')
      .set('Authorization', `Bearer ${validToken}`);
    expect(res.status).toBe(200);
    expect(res.body.deleted).toBe(7);
  });

  it('requires authentication', async () => {
    const res = await request(app).delete('/api/contact-log');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/skills', () => {
  it('returns all skills', async () => {
    db.query.mockResolvedValue({ rows: [{ id: 's1', name: 'Node.js', proficiency: 4 }] });
    const res = await request(app).get('/api/skills');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });
});

describe('POST /api/skills', () => {
  it('creates skill when authenticated', async () => {
    db.query.mockResolvedValue({ rows: [{ id: 's1', name: 'React', category: 'frontend', proficiency: 4 }] });
    const res = await request(app)
      .post('/api/skills')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ name: 'React', category: 'frontend', proficiency: 4 });
    expect(res.status).toBe(201);
  });

  it('returns 400 for missing name', async () => {
    const res = await request(app)
      .post('/api/skills')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ category: 'frontend' });
    expect(res.status).toBe(400);
  });
});

describe('PUT /api/skills/:id', () => {
  it('updates skill when authenticated', async () => {
    db.query.mockResolvedValue({ rows: [{ id: 's1', name: 'Updated', proficiency: 5 }] });
    const res = await request(app)
      .put('/api/skills/s1')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ name: 'Updated', category: 'frontend', proficiency: 5, display_order: 1 });
    expect(res.status).toBe(200);
  });
});

describe('DELETE /api/skills/:id', () => {
  it('deletes skill', async () => {
    db.query.mockResolvedValue({ rows: [] });
    const res = await request(app)
      .delete('/api/skills/s1')
      .set('Authorization', `Bearer ${validToken}`);
    expect(res.status).toBe(200);
  });
});

describe('GET /api/settings', () => {
  it('returns settings as flat object', async () => {
    db.query.mockResolvedValue({ rows: [{ key: 'site_title', value: '"My Site"' }, { key: 'email', value: '"a@b.com"' }] });
    const res = await request(app).get('/api/settings');
    expect(res.status).toBe(200);
    expect(res.body.site_title).toBeDefined();
  });
});

describe('PUT /api/settings', () => {
  it('upserts setting when authenticated', async () => {
    db.query.mockResolvedValue({ rows: [] });
    const res = await request(app)
      .put('/api/settings')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ key: 'site_title', value: 'My Portfolio' });
    expect(res.status).toBe(200);
  });
});

describe('DELETE /api/settings/:key', () => {
  it('deletes setting when authenticated', async () => {
    db.query.mockResolvedValue({ rows: [{ key: 'old_key' }] });
    const res = await request(app)
      .delete('/api/settings/old_key')
      .set('Authorization', `Bearer ${validToken}`);
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Setting deleted');
  });

  it('returns 404 for missing key', async () => {
    db.query.mockResolvedValue({ rows: [] });
    const res = await request(app)
      .delete('/api/settings/nope')
      .set('Authorization', `Bearer ${validToken}`);
    expect(res.status).toBe(404);
  });

  it('requires authentication', async () => {
    const res = await request(app).delete('/api/settings/old_key');
    expect(res.status).toBe(401);
  });
});

describe('POST /api/upload', () => {
  it('returns 401 without auth', async () => {
    const res = await request(app).post('/api/upload');
    expect(res.status).toBe(401);
  });

  it('returns 400 with no file', async () => {
    const res = await request(app)
      .post('/api/upload')
      .set('Authorization', `Bearer ${validToken}`);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('No file uploaded');
  });
});

describe('DELETE /api/upload/:filename', () => {
  it('returns 404 for missing file', async () => {
    const res = await request(app)
      .delete('/api/upload/nonexistent.txt')
      .set('Authorization', `Bearer ${validToken}`);
    expect(res.status).toBe(404);
  });

  it('deletes existing file', async () => {
    const fs = require('fs');
    fs.writeFileSync('/tmp/test-delete.txt', 'hello');
    const res = await request(app)
      .delete('/api/upload/test-delete.txt')
      .set('Authorization', `Bearer ${validToken}`);
    expect(res.status).toBe(200);
  });
});

describe('Error Handler', () => {
  it('handles DB unique constraint error (23505)', async () => {
    const pgError = { code: '23505', message: 'duplicate key' };
    db.query.mockRejectedValue(pgError);
    const res = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ title_en: 'Test', title_ar: 'اختبار', slug: 'test' });
    expect(res.status).toBe(409);
  });

  it('handles generic DB error', async () => {
    db.query.mockRejectedValue(new Error('DB connection lost'));
    const res = await request(app).get('/api/projects');
    expect(res.status).toBe(500);
  });
});

describe('POST /api/chat/lead', () => {
  it('validates required fields', async () => {
    const res = await request(app)
      .post('/api/chat/lead')
      .send({ sessionId: 's1', name: '', contact: '' });
    expect(res.status).toBe(400);
  });

  it('rejects invalid kind', async () => {
    const res = await request(app)
      .post('/api/chat/lead')
      .send({ sessionId: 's1', name: 'A', contact: 'a@b.com', kind: 'spam' });
    expect(res.status).toBe(400);
  });

  it('returns 404 for unknown session', async () => {
    db.query.mockResolvedValue({ rows: [] });
    const res = await request(app)
      .post('/api/chat/lead')
      .send({ sessionId: 'nope', name: 'A', contact: 'a@b.com', kind: 'project' });
    expect(res.status).toBe(404);
  });

  it('marks lead and creates inbox message (201)', async () => {
    db.query
      .mockResolvedValueOnce({ rows: [{ id: 's1' }] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [{ id: 'm9' }] });
    const res = await request(app)
      .post('/api/chat/lead')
      .send({ sessionId: 's1', name: 'Sara', contact: 'sara@mail.com', kind: 'consultation', details: 'Need a store' });
    expect(res.status).toBe(201);
    expect(res.body.data.messageId).toBe('m9');
    expect(db.query).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE chat_sessions'),
      expect.arrayContaining(['sara@mail.com'])
    );
  });
});

describe('POST /api/chat/send actions', () => {
  it('strips action tags and returns structured actions', async () => {
    process.env.GROQ_API_KEY = 'test-key';
    globalThis.__groqCompletions.create.mockResolvedValue({
      choices: [{ message: { content: 'بالتأكيد! اضغط الزر بالأسفل.\n[ACTION:book]' } }],
    });
    db.query
      .mockResolvedValueOnce({ rows: [{ id: 's1' }] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] });
    const res = await request(app)
      .post('/api/chat/send')
      .send({ message: 'أريد حجز استشارة' });
    expect(res.status).toBe(200);
    expect(res.body.data.reply).not.toContain('[ACTION');
    expect(res.body.data.actions).toEqual([{ type: 'book' }]);
    delete process.env.GROQ_API_KEY;
  });
});

describe('POST /api/analytics/track', () => {
  it('records a pageview (201)', async () => {
    db.query.mockResolvedValue({ rows: [] });
    const res = await request(app)
      .post('/api/analytics/track')
      .set('User-Agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0')
      .send({ path: '/projects', referrer: 'https://google.com/search', lang: 'ar' });
    expect(res.status).toBe(201);
    expect(res.body.data.tracked).toBe(true);
    expect(db.query).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO analytics_events'),
      expect.arrayContaining(['/projects'])
    );
  });

  it('skips admin paths without storing', async () => {
    db.query.mockResolvedValue({ rows: [] });
    const res = await request(app)
      .post('/api/analytics/track')
      .send({ path: '/admin/dashboard' });
    expect(res.status).toBe(201);
    expect(res.body.data.tracked).toBe(false);
    expect(db.query).not.toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO analytics_events'),
      expect.anything()
    );
  });

  it('validates path', async () => {
    const res = await request(app)
      .post('/api/analytics/track')
      .send({ path: 'not-a-path' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/analytics/summary', () => {
  it('returns report shape when authenticated', async () => {
    db.query
      .mockResolvedValueOnce({ rows: [{ views: '10', uniques: '4' }] })
      .mockResolvedValueOnce({ rows: [{ views: '2', uniques: '2' }] })
      .mockResolvedValueOnce({ rows: [{ day: '2026-09-04', views: '10', uniques: '4' }] })
      .mockResolvedValueOnce({ rows: [{ path: '/', views: '6' }] })
      .mockResolvedValueOnce({ rows: [{ ref: '(direct)', views: '6' }] })
      .mockResolvedValueOnce({ rows: [{ browser: 'Chrome', views: '8' }] })
      .mockResolvedValueOnce({ rows: [{ device: 'desktop', views: '9' }] });
    const res = await request(app)
      .get('/api/analytics/summary?days=7')
      .set('Authorization', `Bearer ${validToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.totals.views).toBe(10);
    expect(res.body.data.series).toHaveLength(7);
    expect(res.body.data.topPages[0].path).toBe('/');
  });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/analytics/summary');
    expect(res.status).toBe(401);
  });
});

describe('Draft gating (public sees published only)', () => {
  it('forces published filter for anonymous project listings', async () => {
    db.query.mockResolvedValue({ rows: [] });
    await request(app).get('/api/projects');
    const sql = db.query.mock.calls[0][0];
    expect(sql).toContain(`status = 'published'`);
  });

  it('shows all statuses to authenticated admin', async () => {
    db.query.mockResolvedValue({ rows: [] });
    await request(app)
      .get('/api/projects?status=draft')
      .set('Authorization', `Bearer ${validToken}`);
    const sql = db.query.mock.calls[0][0];
    expect(sql).not.toContain(`status = 'published'`);
    expect(sql).toContain('status = $1');
  });

  it('forces published filter for anonymous blog listings', async () => {
    db.query.mockResolvedValue({ rows: [] });
    await request(app).get('/api/blog');
    expect(db.query.mock.calls[0][0]).toContain('published = 1');
  });

  it('returns 404 for draft slug to anonymous visitors', async () => {
    // Mock simulates a draft row; controller SQL excludes it, but mocks ignore
    // SQL — so assert the generated SQL carries the published guard instead.
    db.query.mockResolvedValue({ rows: [] });
    const res = await request(app).get('/api/blog/draft-post');
    expect(res.status).toBe(404);
    expect(db.query.mock.calls[0][0]).toContain('published = 1');
  });
});

describe('Pagination hardening', () => {
  it('clamps huge limits to 50', async () => {
    db.query
      .mockResolvedValueOnce({ rows: [{ count: '1000' }] })
      .mockResolvedValueOnce({ rows: [] });
    const res = await request(app).get('/api/projects?limit=999999');
    expect(res.status).toBe(200);
    expect(res.body.meta.limit).toBe(50);
  });

  it('answers countOnly without row data', async () => {
    db.query.mockResolvedValueOnce({ rows: [{ count: '19' }] });
    const res = await request(app).get('/api/projects?countOnly=1');
    expect(res.status).toBe(200);
    expect(res.body.meta.total).toBe(19);
    expect(res.body.data).toHaveLength(0);
    expect(db.query).toHaveBeenCalledTimes(1);
  });

  it('rejects reorder without orders array', async () => {
    const res = await request(app)
      .put('/api/projects/reorder/batch')
      .set('Authorization', `Bearer ${validToken}`)
      .send({});
    expect(res.status).toBe(400);
  });
});

describe('Write-path validation', () => {
  it('rejects out-of-range rating on testimonial update', async () => {
    const res = await request(app)
      .put('/api/testimonials/t1')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ rating: 99 });
    expect(res.status).toBe(400);
  });

  it('allows partial skill updates without wiping fields', async () => {
    db.query.mockResolvedValue({ rows: [{ id: 's1', name: 'Node.js' }] });
    const res = await request(app)
      .put('/api/skills/s1')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ proficiency: 5 });
    expect(res.status).toBe(200);
    expect(db.query.mock.calls[0][0]).toContain('COALESCE');
  });

  it('rejects short names on contact', async () => {
    const res = await request(app)
      .post('/api/messages')
      .send({ name: 'A', email: 'a@b.com', message: 'Hello world, this is long enough' });
    expect(res.status).toBe(400);
  });
});
