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
      find: jest.fn(),
    },
  };
});

jest.mock('../src/models/MaintenanceRequest', () => {
  const actual = jest.requireActual('../src/models/MaintenanceRequest');
  return {
    ...actual,
    MaintenanceRequest: {
      aggregate: jest.fn(),
      find: jest.fn(),
    },
  };
});

describe('Dashboard Statistics API', () => {
  const userId = '507f1f77bcf86cd799439011';
  const staffId = '507f1f77bcf86cd799439012';
  const userToken = jwt.sign({ id: userId, role: 'user' }, getJwtSecret());
  const staffToken = jwt.sign({ id: staffId, role: 'staff' }, getJwtSecret());

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('GET /api/stats/user returns scoped user statistics and recentRequests', async () => {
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
    MaintenanceRequest.find.mockReturnValue({
      populate: jest.fn().mockReturnValue({
        populate: jest.fn().mockReturnValue({
          sort: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([{ _id: 'r1', title: 'Test' }]),
          }),
        }),
      }),
    });

    const res = await request(app)
      .get('/api/stats/user')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(3);
    expect(res.body.statusCounts.Pending).toBe(1);
    expect(res.body.statusCounts.Resolved).toBe(2);
    expect(res.body.statusCounts.Rejected).toBe(0);
    expect(res.body.recentRequests).toHaveLength(1);
  });

  test('GET /api/stats/staff enforces staff role and returns staff workloads', async () => {
    User.findById.mockResolvedValue({ _id: userId, name: 'Aarav', role: 'user' });
    const forbidden = await request(app)
      .get('/api/stats/staff')
      .set('Authorization', `Bearer ${userToken}`);
    expect(forbidden.status).toBe(403);

    User.findById.mockResolvedValue({ _id: staffId, name: 'Anita', role: 'staff' });
    MaintenanceRequest.aggregate
      .mockResolvedValueOnce([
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

    MaintenanceRequest.find.mockReturnValue({
      populate: jest.fn().mockReturnValue({
        populate: jest.fn().mockReturnValue({
          sort: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([]),
          }),
        }),
      }),
    });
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
});
