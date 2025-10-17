const request = require('supertest');
const app = require('../server');

describe('API Health Check', () => {
  test('GET /api/health should return 200', async () => {
    const response = await request(app)
      .get('/api/health')
      .expect(200);
    
    expect(response.body.status).toBe('OK');
    expect(response.body).toHaveProperty('timestamp');
    expect(response.body).toHaveProperty('uptime');
  });
});

describe('Authentication Endpoints', () => {
  test('POST /api/auth/register should require valid data', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({})
      .expect(400);
    
    expect(response.body.success).toBe(false);
  });

  test('POST /api/auth/login should require valid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({})
      .expect(400);
    
    expect(response.body.success).toBe(false);
  });
});

describe('Blog Endpoints', () => {
  test('GET /api/blog should return blog posts', async () => {
    const response = await request(app)
      .get('/api/blog')
      .expect(200);
    
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveProperty('blogs');
    expect(response.body.data).toHaveProperty('pagination');
  });

  test('GET /api/blog/categories/all should return categories', async () => {
    const response = await request(app)
      .get('/api/blog/categories/all')
      .expect(200);
    
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveProperty('categories');
  });
});

describe('Projects Endpoints', () => {
  test('GET /api/projects should return projects', async () => {
    const response = await request(app)
      .get('/api/projects')
      .expect(200);
    
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveProperty('projects');
    expect(response.body.data).toHaveProperty('pagination');
  });

  test('GET /api/projects/categories/all should return categories', async () => {
    const response = await request(app)
      .get('/api/projects/categories/all')
      .expect(200);
    
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveProperty('categories');
  });
});

describe('Messages Endpoints', () => {
  test('POST /api/messages should require valid data', async () => {
    const response = await request(app)
      .post('/api/messages')
      .send({})
      .expect(400);
    
    expect(response.body.success).toBe(false);
  });
});

describe('Error Handling', () => {
  test('GET /api/nonexistent should return 404', async () => {
    const response = await request(app)
      .get('/api/nonexistent')
      .expect(404);
    
    expect(response.body.success).toBe(false);
  });
});