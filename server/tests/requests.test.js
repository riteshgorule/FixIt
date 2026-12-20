const mongoose = require('mongoose');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const { User } = require('../src/models/User');
const { MaintenanceRequest } = require('../src/models/MaintenanceRequest');
const { getJwtSecret } = require('../src/middleware/auth');

jest.mock('../src/models/User', () => {
  const actual = jest.requireActual('../src/models/User');
  return {
    ...actual,
    User: {
      findById: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      find: jest.fn(),
    },
  };
});

jest.mock('../src/models/MaintenanceRequest', () => {
  const actual = jest.requireActual('../src/models/MaintenanceRequest');
  return {
    ...actual,
    MaintenanceRequest: {
      create: jest.fn(),
      findById: jest.fn(),
      find: jest.fn(),
      aggregate: jest.fn(),
    },
  };
});

describe('Maintenance Requests, Comments & Activity API', () => {
  const userId = new mongoose.Types.ObjectId();
  const otherUserId = new mongoose.Types.ObjectId();
  const staffId = new mongoose.Types.ObjectId();
  const reqId = new mongoose.Types.ObjectId();

  const userToken = jwt.sign({ id: userId.toString(), role: 'user' }, getJwtSecret());
  const staffToken = jwt.sign({ id: staffId.toString(), role: 'staff' }, getJwtSecret());

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('POST /api/requests creates a Pending request for authenticated user', async () => {
    User.findById.mockResolvedValue({ _id: userId, name: 'Aarav', role: 'user' });
    const createdDoc = {
      _id: reqId,
      ticketId: 'FX-1001',
      title: 'Broken chair',
      description: 'Chair leg snapped',
      category: 'Furniture',
      priority: 'Medium',
      status: 'Pending',
      createdBy: userId,
    };
    MaintenanceRequest.create.mockResolvedValue(createdDoc);

    const res = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        title: 'Broken chair',
        description: 'Chair leg snapped',
        category: 'Furniture',
        priority: 'Medium',
      });

    expect(res.status).toBe(201);
    expect(res.body.request.status).toBe('Pending');
    expect(MaintenanceRequest.create).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'Pending',
        createdBy: userId,
      })
    );
  });

  test('POST /api/requests rejects missing required fields', async () => {
    User.findById.mockResolvedValue({ _id: userId, name: 'Aarav', role: 'user' });

    const res = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${userToken}`)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Title is required');
  });

  test('POST /api/requests rejects invalid category', async () => {
    User.findById.mockResolvedValue({ _id: userId, name: 'Aarav', role: 'user' });

    const res = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        title: 'Test',
        description: 'Test description',
        category: 'InvalidCategory',
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Invalid maintenance category');
  });

  test('POST /api/requests rejects invalid priority', async () => {
    User.findById.mockResolvedValue({ _id: userId, name: 'Aarav', role: 'user' });

    const res = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        title: 'Test',
        description: 'Test description',
        category: 'Furniture',
        priority: 'Critical',
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Invalid priority level');
  });

  test('GET /api/requests scopes normal users to own requests and staff to all', async () => {
    User.findById.mockResolvedValue({ _id: userId, name: 'Aarav', role: 'user' });
    MaintenanceRequest.find.mockResolvedValue([]);

    await request(app).get('/api/requests?status=Pending').set('Authorization', `Bearer ${userToken}`);
    expect(MaintenanceRequest.find).toHaveBeenCalledWith(
      expect.objectContaining({ createdBy: userId, status: 'Pending' })
    );

    jest.clearAllMocks();
    User.findById.mockResolvedValue({ _id: staffId, name: 'Anita', role: 'staff' });
    MaintenanceRequest.find.mockResolvedValue([]);

    await request(app).get('/api/requests').set('Authorization', `Bearer ${staffToken}`);
    expect(MaintenanceRequest.find).toHaveBeenCalledWith({});
  });

  test('GET /api/requests/:id validates ObjectId and returns 404 for non-existent request', async () => {
    User.findById.mockResolvedValue({ _id: userId, name: 'Aarav', role: 'user' });

    const invalidRes = await request(app)
      .get('/api/requests/not-an-id')
      .set('Authorization', `Bearer ${userToken}`);
    expect(invalidRes.status).toBe(400);

    // Mock findById to return null for the specific ID
    MaintenanceRequest.findById.mockResolvedValue(null);

    const notFoundRes = await request(app)
      .get(`/api/requests/${reqId}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(notFoundRes.status).toBe(404);
    expect(notFoundRes.body.message).toBe('Maintenance request not found');
  });

  test('GET /api/requests/:id enforces owner access for non-staff', async () => {
    User.findById.mockResolvedValue({ _id: userId, name: 'Aarav', role: 'user' });

    // Mock findById to return a request owned by another user
    MaintenanceRequest.findById.mockResolvedValue({
      _id: reqId,
      createdBy: otherUserId,
      comments: [],
      activityHistory: [],
    });

    const forbiddenRes = await request(app)
      .get(`/api/requests/${reqId}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(forbiddenRes.status).toBe(403);
    expect(forbiddenRes.body.message).toBe('Forbidden: you can only view your own requests');
  });

  test('PATCH /api/requests/:id/status is staff-only', async () => {
    User.findById.mockResolvedValue({ _id: userId, name: 'Aarav', role: 'user' });
    const userRes = await request(app)
      .patch(`/api/requests/${reqId}/status`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ status: 'In Progress' });
    expect(userRes.status).toBe(403);
  });

  test('PATCH /api/requests/:id/status rejects invalid status', async () => {
    User.findById.mockResolvedValue({ _id: staffId, name: 'Anita', role: 'staff' });

    const res = await request(app)
      .patch(`/api/requests/${reqId}/status`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ status: 'InvalidStatus' });

    expect(res.status).toBe(400);
    expect(res.body.message).toContain('Status must be');
  });

  test('PATCH /api/requests/:id/status updates status for staff', async () => {
    User.findById.mockResolvedValue({ _id: staffId, name: 'Anita', role: 'staff' });
    const save = jest.fn().mockResolvedValue(true);
    const doc = {
      _id: reqId,
      status: 'Pending',
      resolutionNotes: '',
      activityHistory: [],
      save,
    };
    // First call to findById returns doc, second returns populated chain
    MaintenanceRequest.findById
      .mockResolvedValueOnce(doc)
      .mockReturnValueOnce({
        populate: jest.fn().mockResolvedValue({ ...doc, status: 'Rejected' }),
      });

    const res = await request(app)
      .patch(`/api/requests/${reqId}/status`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ status: 'Rejected', note: 'Duplicate request' });

    expect(res.status).toBe(200);
    expect(doc.status).toBe('Rejected');
    expect(doc.activityHistory).toHaveLength(1);
    expect(doc.activityHistory[0]).toMatchObject({
      action: 'Status updated',
      status: 'Rejected',
      actorName: 'Anita',
    });
  });

  test('POST /api/requests/:id/comments is staff-only', async () => {
    User.findById.mockResolvedValue({ _id: userId, name: 'Aarav', role: 'user' });

    const emptyRes = await request(app)
      .post(`/api/requests/${reqId}/comments`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ text: '   ' });
    expect(emptyRes.status).toBe(403);
  });

  test('POST /api/requests/:id/comments rejects empty comment for staff', async () => {
    User.findById.mockResolvedValue({ _id: staffId, name: 'Anita', role: 'staff' });

    const res = await request(app)
      .post(`/api/requests/${reqId}/comments`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ text: '' });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Comment text cannot be empty');
  });

  test('POST /api/requests/:id/comments adds comment for staff', async () => {
    User.findById.mockResolvedValue({ _id: staffId, name: 'Anita', role: 'staff' });
    const save = jest.fn().mockResolvedValue(true);
    const doc = {
      _id: reqId,
      status: 'In Progress',
      comments: [],
      activityHistory: [],
      save,
    };
    MaintenanceRequest.findById
      .mockResolvedValueOnce(doc)
      .mockReturnValueOnce({
        populate: jest.fn().mockResolvedValue(doc),
      });

    const res = await request(app)
      .post(`/api/requests/${reqId}/comments`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ text: 'Ordered replacement valve' });

    expect(res.status).toBe(201);
    expect(doc.comments).toHaveLength(1);
    expect(doc.activityHistory).toHaveLength(1);
    expect(doc.activityHistory[0].action).toBe('Comment added');
  });

  test('GET /api/requests/:id/comments enforces owner/staff access', async () => {
    User.findById.mockResolvedValue({ _id: userId, name: 'Aarav', role: 'user' });

    // Mock findById to return a request with comments from another user
    MaintenanceRequest.findById.mockResolvedValue({
      _id: reqId,
      createdBy: otherUserId,
      comments: [],
      activityHistory: [],
    });

    const res = await request(app)
      .get(`/api/requests/${reqId}/comments`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(403);
    expect(res.body.message).toBe('Forbidden: you can only view comments on your own requests');
  });

  test('PATCH /api/requests/:id/assign is staff-only', async () => {
    User.findById.mockResolvedValue({ _id: userId, name: 'Aarav', role: 'user' });
    const res = await request(app)
      .patch(`/api/requests/${reqId}/assign`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ staffId: staffId });
    expect(res.status).toBe(403);
  });

  test('PATCH /api/requests/:id/assign rejects invalid staff ID', async () => {
    User.findById.mockResolvedValue({ _id: staffId, name: 'Anita', role: 'staff' });
    MaintenanceRequest.findById.mockResolvedValue({
      _id: reqId,
      status: 'Pending',
      assignedTo: null,
      activityHistory: [],
      save: jest.fn(),
    });

    const res = await request(app)
      .patch(`/api/requests/${reqId}/assign`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ staffId: 'invalid-id' });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Invalid staff user ID');
  });

  test('PATCH /api/requests/:id/resolution is staff-only', async () => {
    User.findById.mockResolvedValue({ _id: userId, name: 'Aarav', role: 'user' });
    const res = await request(app)
      .patch(`/api/requests/${reqId}/resolution`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ resolutionNotes: 'Fixed it' });
    expect(res.status).toBe(403);
  });

  test('PATCH /api/requests/:id/resolution rejects empty resolution notes', async () => {
    User.findById.mockResolvedValue({ _id: staffId, name: 'Anita', role: 'staff' });

    const res = await request(app)
      .patch(`/api/requests/${reqId}/resolution`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ resolutionNotes: '' });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Resolution notes cannot be empty');
  });

  test('GET /api/stats/user returns user statistics', async () => {
    User.findById.mockResolvedValue({ _id: userId, name: 'Aarav', role: 'user' });
    MaintenanceRequest.aggregate.mockResolvedValue([
      {
        totalCount: [{ count: 3 }],
        byStatus: [
          { _id: 'Pending', count: 1 },
          { _id: 'Resolved', count: 2 },
        ],
        byCategory: [{ _id: 'Electrical', count: 3 }],
        byPriority: [{ _id: 'High', count: 3 }],
        unassigned: [{ count: 1 }],
        urgentOpen: [],
      },
    ]);
    MaintenanceRequest.find.mockResolvedValue([]);

    const res = await request(app)
      .get('/api/stats/user')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(3);
    expect(res.body.statusCounts.Pending).toBe(1);
    expect(res.body.statusCounts.Resolved).toBe(2);
    expect(res.body.recentRequests).toHaveLength(1);
  });

  test('GET /api/stats/staff enforces staff role', async () => {
    User.findById.mockResolvedValue({ _id: userId, name: 'Aarav', role: 'user' });
    const forbidden = await request(app)
      .get('/api/stats/staff')
      .set('Authorization', `Bearer ${userToken}`);
    expect(forbidden.status).toBe(403);

    User.findById.mockResolvedValue({ _id: staffId, name: 'Anita', role: 'staff' });
    MaintenanceRequest.aggregate.mockResolvedValueOnce([
      {
        totalCount: [{ count: 4 }],
        byStatus: [{ _id: 'Pending', count: 2 }, { _id: 'Rejected', count: 1 }],
        byCategory: [],
        byPriority: [{ _id: 'Urgent', count: 1 }],
        unassigned: [{ count: 2 }],
        urgentOpen: [{ count: 1 }],
      },
    ])
    .mockResolvedValueOnce([{ _id: staffId, active: 1, resolved: 1 }]);

    MaintenanceRequest.find.mockResolvedValue([]);
    User.find.mockReturnValue({
      select: jest.fn().mockReturnValue({
        sort: jest.fn().mockResolvedValue([
          { _id: staffId, name: 'Anita', email: 'anita@campus.edu', department: 'Facilities' },
        ]),
      }),
    });

    const res = await request(app)
      .get('/api/stats/staff')
      .set('Authorization', `Bearer ${staffToken}`);

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(4);
    expect(res.body.unassignedCount).toBe(2);
    expect(res.body.statusCounts.Rejected).toBe(1);
    expect(res.body.staffWorkloads[0]).toMatchObject({
      name: 'Anita',
      active: 1,
      resolved: 1,
    });
  });

  test('GET /api/stats/user with normal user token returns scoped stats', async () => {
    User.findById.mockResolvedValue({ _id: userId, name: 'Aarav', role: 'user' });
    MaintenanceRequest.aggregate.mockResolvedValue([
      {
        totalCount: [{ count: 5 }],
        byStatus: [
          { _id: 'Pending', count: 2 },
          { _id: 'In Progress', count: 1 },
          { _id: 'Resolved', count: 2 },
        ],
        byCategory: [],
        byPriority: [],
        unassigned: [],
        urgentOpen: [],
      },
    ]);
    MaintenanceRequest.find.mockResolvedValue([]);

    const res = await request(app)
      .get('/api/stats/user')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(5);
    expect(Object.values(res.body.statusCounts).reduce((a, b) => a + b, 0)).toBe(5);
  });
});