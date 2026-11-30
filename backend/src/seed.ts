import { db, initDatabase } from './db.js';

export function seedDatabase(): void {
  initDatabase();

  const userCount = db.prepare('SELECT count(*) as count FROM users').get() as { count: number };
  if (userCount.count > 0) {
    console.log('Database already seeded. Skipping initial seeding.');
    return;
  }

  console.log('Seeding database with initial users and tickets...');

  const insertUser = db.prepare(`
    INSERT INTO users (id, name, email, role, avatar)
    VALUES (?, ?, ?, ?, ?)
  `);

  const users = [
    ['usr_1', 'Sarah Chen', 'sarah.chen@platform.internal', 'Lead SRE', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'],
    ['usr_2', 'Alex Rivera', 'alex.rivera@platform.internal', 'Frontend Engineer', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'],
    ['usr_3', 'Priya Sharma', 'priya.sharma@platform.internal', 'Database Architect', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150'],
    ['usr_4', 'Marcus Vance', 'marcus.vance@platform.internal', 'Support Specialist', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150'],
    ['usr_5', 'Elena Rostov', 'elena.rostov@platform.internal', 'Security Analyst', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150']
  ];

  for (const user of users) {
    insertUser.run(...user);
  }

  const insertTicket = db.prepare(`
    INSERT INTO tickets (id, title, description, category, priority, status, assigned_user_id, created_at, updated_at, due_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertComment = db.prepare(`
    INSERT INTO comments (id, ticket_id, author_id, content, created_at)
    VALUES (?, ?, ?, ?, ?)
  `);

  const insertActivity = db.prepare(`
    INSERT INTO activity_timeline (id, ticket_id, type, details, created_at)
    VALUES (?, ?, ?, ?, ?)
  `);

  const now = new Date();
  const pastDays = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();
  const futureDays = (d: number) => new Date(now.getTime() + d * 86400000).toISOString();

  const tickets = [
    {
      id: 'TCK-1001',
      title: 'Payment Gateway Connection Timeout on Checkout',
      description: 'Customers on EU cluster are experiencing HTTP 504 gateway timeout when submitting payment requests via Stripe API. Redis token cache latency is spiking above 800ms.',
      category: 'Technical Issue',
      priority: 'Critical',
      status: 'In Progress',
      assignedUserId: 'usr_1',
      createdAt: pastDays(3),
      updatedAt: pastDays(1),
      dueDate: pastDays(1) // Overdue
    },
    {
      id: 'TCK-1002',
      title: 'Mobile navigation drawer closes unexpectedly on iOS Safari',
      description: 'When tapping hamburger menu on iOS 17.4 Safari, the backdrop click event fires prematurely closing the drawer before user can select a link.',
      category: 'Bug Report',
      priority: 'Medium',
      status: 'Open',
      assignedUserId: 'usr_2',
      createdAt: pastDays(5),
      updatedAt: pastDays(4),
      dueDate: futureDays(4)
    },
    {
      id: 'TCK-1003',
      title: 'PostgreSQL connection pool exhaustion during peak reporting jobs',
      description: 'Nightly analytics jobs query raw audit tables without read-replica routing, causing connection pool exhaustion on the primary database.',
      category: 'Technical Issue',
      priority: 'High',
      status: 'Open',
      assignedUserId: 'usr_3',
      createdAt: pastDays(2),
      updatedAt: pastDays(2),
      dueDate: pastDays(0.5) // Overdue
    },
    {
      id: 'TCK-1004',
      title: 'Add export to CSV and PDF functionality for Quarterly Reports',
      description: 'Enterprise account managers need to export filtered ticket tables and resolution metrics into downloadable CSV and formatted PDF reports.',
      category: 'Feature Request',
      priority: 'Low',
      status: 'Open',
      assignedUserId: 'usr_4',
      createdAt: pastDays(7),
      updatedAt: pastDays(6),
      dueDate: futureDays(10)
    },
    {
      id: 'TCK-1005',
      title: 'Enterprise SSO SAML Certificate Expiration Alert',
      description: 'The IdP metadata certificate for Acme Corp SSO will expire in 14 days. Needs proactive certificate rotation to avoid user lockout.',
      category: 'Account Issue',
      priority: 'High',
      status: 'Resolved',
      assignedUserId: 'usr_5',
      createdAt: pastDays(10),
      updatedAt: pastDays(2),
      dueDate: futureDays(2)
    },
    {
      id: 'TCK-1006',
      title: 'API rate limiting header documentation update',
      description: 'Clarify X-RateLimit-Remaining and Retry-After header behavior in the developer portal documentation for 429 responses.',
      category: 'General Support',
      priority: 'Low',
      status: 'Closed',
      assignedUserId: 'usr_4',
      createdAt: pastDays(15),
      updatedAt: pastDays(12),
      dueDate: pastDays(8)
    },
    {
      id: 'TCK-1007',
      title: 'Memory leak detected in WebSocket notification consumer',
      description: 'Pod restarts every 6 hours due to OOMKilled in socket-service. Heap snapshot reveals detached DOM nodes and unclosed RxJS subscriptions.',
      category: 'Bug Report',
      priority: 'Critical',
      status: 'In Progress',
      assignedUserId: 'usr_1',
      createdAt: pastDays(4),
      updatedAt: pastDays(1),
      dueDate: futureDays(1)
    },
    {
      id: 'TCK-1008',
      title: 'Two-Factor Authentication SMS delivery delays in APAC region',
      description: 'Users in Japan and Australia report 5-10 minute delays receiving SMS OTP tokens. Need to route traffic to alternate SMS fallback provider.',
      category: 'Account Issue',
      priority: 'High',
      status: 'Open',
      assignedUserId: 'usr_5',
      createdAt: pastDays(1),
      updatedAt: pastDays(1),
      dueDate: futureDays(3)
    }
  ];

  for (const t of tickets) {
    insertTicket.run(t.id, t.title, t.description, t.category, t.priority, t.status, t.assignedUserId, t.createdAt, t.updatedAt, t.dueDate);

    // Initial creation timeline
    insertActivity.run(
      `act_${Math.random().toString(36).substring(2, 9)}`,
      t.id,
      'CREATED',
      `Ticket was submitted with priority "${t.priority}" and category "${t.category}"`,
      t.createdAt
    );

    // Assignment activity
    insertActivity.run(
      `act_${Math.random().toString(36).substring(2, 9)}`,
      t.id,
      'ASSIGNED',
      `Assigned to user ID ${t.assignedUserId}`,
      t.createdAt
    );
  }

  // Add initial comments
  insertComment.run(
    'cmt_1',
    'TCK-1001',
    'usr_1',
    'Investigating Redis latency metrics. Spikes coincide with EU morning checkout volume. Deploying connection pool scale-out.',
    pastDays(2)
  );

  insertComment.run(
    'cmt_2',
    'TCK-1001',
    'usr_3',
    'Checked network latency to Stripe EU gateway. Roundtrip is normal (~28ms). Issue is definitely in our internal token cache serialization.',
    pastDays(1)
  );

  insertActivity.run(
    'act_101',
    'TCK-1001',
    'COMMENT_ADDED',
    'Sarah Chen added a technical update regarding Redis cache latency',
    pastDays(2)
  );

  insertActivity.run(
    'act_102',
    'TCK-1001',
    'STATUS_CHANGED',
    'Status changed from "Open" to "In Progress"',
    pastDays(2)
  );

  console.log('Database seeding successfully completed.');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase();
}
