const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const { User } = require('../src/models/User');
const { getJwtSecret } = require('../src/middleware/auth');

jest.mock('../src/models/User', () => {
  const actual = jest.requireActual('../src/models/User');
  return {
    ...actual,
    User: {
      findOne: jest.fn(),
      create: jest.fn(),
      findById: jest.fn(),
      find: jest.fn(),
    },
  };
});

describe('Auth & Role API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('POST /api/auth/register creates user with default user role and returns JWT', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      _id: '507f1f77bcf86cd799439011',
      name: 'Aarav Mehta',
      email: 'aarav@campus.edu',
      role: 'user',
      department: 'CS',
      createdAt: '2026-12-20T05:00:00.000Z',
    });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Aarav Mehta',
      email: 'aarav@campus.edu',
      password: 'password123',
      department: 'CS',
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user).toMatchObject({
      name: 'Aarav Mehta',
      email: 'aarav@campus.edu',
      role: 'user',
    });
    expect(User.create).toHaveBeenCalledWith(
      expect.objectContaining({ role: 'user', email: 'aarav@campus.edu' })
    );
  });

  test('POST /api/auth/register supports staff role and rejects invalid role', async () => {
    const badRes = await request(app).post('/api/auth/register').send({
      name: 'Test',
      email: 'test@campus.edu',
      password: 'password123',
      role: 'superadmin',
    });

    expect(badRes.status).toBe(400);

    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      _id: '507f1f77bcf86cd799439012',
      name: 'Anita Sharma',
      email: 'anita@campus.edu',
      role: 'staff',
      department: 'Facilities',
      createdAt: '2026-12-20T05:00:00.000Z',
    });

    const okRes = await request(app).post('/api/auth/register').send({
      name: 'Anita Sharma',
      email: 'anita@campus.edu',
      password: 'password123',
      role: 'staff',
      department: 'Facilities',
    });

    expect(okRes.status).toBe(201);
    expect(okRes.body.user.role).toBe('staff');
  });

  test('POST /api/auth/register returns 409 for duplicate email', async () => {
    User.findOne.mockResolvedValue({ _id: 'existing' });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Aarav Mehta',
      email: 'aarav@campus.edu',
      password: 'password123',
    });

    expect(res.status).toBe(409);
  });

  test('POST /api/auth/login validates credentials and returns JWT', async () => {
    const comparePassword = jest.fn().mockResolvedValue(true);
    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue({
        _id: '507f1f77bcf86cd799439011',
        name: 'Aarav Mehta',
        email: 'aarav@campus.edu',
        role: 'user',
        department: 'CS',
        comparePassword,
      }),
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'aarav@campus.edu',
      password: 'password123',
    });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
    expect(comparePassword).toHaveBeenCalledWith('password123');
  });

  test('GET /api/auth/me requires valid token', async () => {
    const unauth = await request(app).get('/api/auth/me');
    expect(unauth.status).toBe(401);

    const token = jwt.sign({ id: '507f1f77bcf86cd799439011', role: 'user' }, getJwtSecret());
    User.findById.mockResolvedValue({
      _id: '507f1f77bcf86cd799439011',
      name: 'Aarav Mehta',
      email: 'aarav@campus.edu',
      role: 'user',
      department: 'CS',
    });

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('aarav@campus.edu');
  });

  test('GET /api/auth/users enforces staff role', async () => {
    const userToken = jwt.sign({ id: 'u1', role: 'user' }, getJwtSecret());
    User.findById.mockResolvedValue({ _id: 'u1', role: 'user' });

    const forbiddenRes = await request(app)
      .get('/api/auth/users')
      .set('Authorization', `Bearer ${userToken}`);
    expect(forbiddenRes.status).toBe(403);

    const staffToken = jwt.sign({ id: 's1', role: 'staff' }, getJwtSecret());
    User.findById.mockResolvedValue({ _id: 's1', role: 'staff' });
    User.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([{ _id: 'u1', name: 'Aarav', role: 'user' }]),
    });

    const okRes = await request(app)
      .get('/api/auth/users')
      .set('Authorization', `Bearer ${staffToken}`);
    expect(okRes.status).toBe(200);
    expect(okRes.body.users).toHaveLength(1);
  });
});
