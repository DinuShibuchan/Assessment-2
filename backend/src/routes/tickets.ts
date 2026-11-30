import { Router, Request, Response } from 'express';
import { db } from '../db.js';

export const ticketsRouter = Router();

// GET /api/tickets - Search, filter, sort
ticketsRouter.get('/', (req: Request, res: Response) => {
  try {
    const {
      search = '',
      category = 'ALL',
      status = 'ALL',
      priority = 'ALL',
      assignedTo = 'ALL',
      sortBy = 'created_at',
      sortOrder = 'desc'
    } = req.query as Record<string, string>;

    let query = `
      SELECT t.*, u.name as assigned_user_name, u.email as assigned_user_email, u.avatar as assigned_user_avatar
      FROM tickets t
      LEFT JOIN users u ON t.assigned_user_id = u.id
      WHERE 1=1
    `;
    const params: unknown[] = [];

    if (search.trim()) {
      query += ` AND (t.title LIKE ? OR t.description LIKE ? OR t.id LIKE ?)`;
      const term = `%${search.trim()}%`;
      params.push(term, term, term);
    }

    if (category !== 'ALL') {
      query += ` AND t.category = ?`;
      params.push(category);
    }

    if (status !== 'ALL') {
      query += ` AND t.status = ?`;
      params.push(status);
    }

    if (priority !== 'ALL') {
      query += ` AND t.priority = ?`;
      params.push(priority);
    }

    if (assignedTo !== 'ALL') {
      query += ` AND t.assigned_user_id = ?`;
      params.push(assignedTo);
    }

    const safeSortColumns: Record<string, string> = {
      createdAt: 't.created_at',
      created_at: 't.created_at',
      updatedAt: 't.updated_at',
      updated_at: 't.updated_at',
      priority: `CASE t.priority WHEN 'Critical' THEN 1 WHEN 'High' THEN 2 WHEN 'Medium' THEN 3 WHEN 'Low' THEN 4 ELSE 5 END`,
      status: 't.status',
      title: 't.title',
      dueDate: 't.due_date',
      due_date: 't.due_date'
    };

    const sortColumn = safeSortColumns[sortBy] || 't.created_at';
    const direction = sortOrder.toLowerCase() === 'asc' ? 'ASC' : 'DESC';
    query += ` ORDER BY ${sortColumn} ${direction}`;

    const rows = db.prepare(query).all(...params) as any[];

    const tickets = rows.map(r => ({
      id: r.id,
      title: r.title,
      description: r.description,
      category: r.category,
      priority: r.priority,
      status: r.status,
      assignedUserId: r.assigned_user_id,
      assignedUser: r.assigned_user_id ? {
        id: r.assigned_user_id,
        name: r.assigned_user_name,
        email: r.assigned_user_email,
        avatar: r.assigned_user_avatar
      } : null,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      dueDate: r.due_date
    }));

    res.json({ success: true, count: tickets.length, data: tickets });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/tickets/:id - Details with comments, user & timeline
ticketsRouter.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const ticketRow = db.prepare(`
      SELECT t.*, u.name as assigned_user_name, u.email as assigned_user_email, u.avatar as assigned_user_avatar
      FROM tickets t
      LEFT JOIN users u ON t.assigned_user_id = u.id
      WHERE t.id = ?
    `).get(id) as any;

    if (!ticketRow) {
      return res.status(404).json({ success: false, error: 'Ticket not found' });
    }

    const commentsRows = db.prepare(`
      SELECT c.*, u.name as author_name, u.email as author_email, u.avatar as author_avatar
      FROM comments c
      LEFT JOIN users u ON c.author_id = u.id
      WHERE c.ticket_id = ?
      ORDER BY c.created_at ASC
    `).all(id) as any[];

    const timelineRows = db.prepare(`
      SELECT * FROM activity_timeline
      WHERE ticket_id = ?
      ORDER BY created_at DESC
    `).all(id) as any[];

    const ticket = {
      id: ticketRow.id,
      title: ticketRow.title,
      description: ticketRow.description,
      category: ticketRow.category,
      priority: ticketRow.priority,
      status: ticketRow.status,
      assignedUserId: ticketRow.assigned_user_id,
      assignedUser: ticketRow.assigned_user_id ? {
        id: ticketRow.assigned_user_id,
        name: ticketRow.assigned_user_name,
        email: ticketRow.assigned_user_email,
        avatar: ticketRow.assigned_user_avatar
      } : null,
      createdAt: ticketRow.created_at,
      updatedAt: ticketRow.updated_at,
      dueDate: ticketRow.due_date,
      comments: commentsRows.map(c => ({
        id: c.id,
        ticketId: c.ticket_id,
        authorId: c.author_id,
        author: {
          id: c.author_id,
          name: c.author_name,
          email: c.author_email,
          avatar: c.author_avatar
        },
        content: c.content,
        createdAt: c.created_at
      })),
      timeline: timelineRows.map(tl => ({
        id: tl.id,
        ticketId: tl.ticket_id,
        type: tl.type,
        details: tl.details,
        createdAt: tl.created_at
      }))
    };

    res.json({ success: true, data: ticket });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/tickets - Create ticket
ticketsRouter.post('/', (req: Request, res: Response) => {
  try {
    const { title, description, category, priority, status = 'Open', assignedUserId = null, dueDate } = req.body;

    if (!title || !description || !category || !priority) {
      return res.status(400).json({ success: false, error: 'Missing required ticket fields' });
    }

    const countRow = db.prepare('SELECT count(*) as count FROM tickets').get() as { count: number };
    const id = `TCK-${1000 + countRow.count + 1}`;
    const now = new Date().toISOString();
    const finalDueDate = dueDate || new Date(Date.now() + 7 * 86400000).toISOString();

    db.prepare(`
      INSERT INTO tickets (id, title, description, category, priority, status, assigned_user_id, created_at, updated_at, due_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, title, description, category, priority, status, assignedUserId, now, now, finalDueDate);

    db.prepare(`
      INSERT INTO activity_timeline (id, ticket_id, type, details, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(`act_${Date.now()}`, id, 'CREATED', `Ticket created with status ${status} and priority ${priority}`, now);

    res.status(201).json({
      success: true,
      data: {
        id,
        title,
        description,
        category,
        priority,
        status,
        assignedUserId,
        createdAt: now,
        updatedAt: now,
        dueDate: finalDueDate
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT /api/tickets/:id - Full update
ticketsRouter.put('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, category, priority, status, assignedUserId, dueDate } = req.body;
    const now = new Date().toISOString();

    const result = db.prepare(`
      UPDATE tickets
      SET title = ?, description = ?, category = ?, priority = ?, status = ?, assigned_user_id = ?, due_date = ?, updated_at = ?
      WHERE id = ?
    `).run(title, description, category, priority, status, assignedUserId, dueDate, now, id);

    if (result.changes === 0) {
      return res.status(404).json({ success: false, error: 'Ticket not found' });
    }

    db.prepare(`
      INSERT INTO activity_timeline (id, ticket_id, type, details, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(`act_${Date.now()}`, id, 'UPDATED', `Ticket details updated`, now);

    res.json({ success: true, message: 'Ticket updated successfully' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PATCH /api/tickets/:id/status - Status change
ticketsRouter.patch('/:id/status', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ success: false, error: 'Status is required' });
    }

    const now = new Date().toISOString();
    const result = db.prepare(`
      UPDATE tickets SET status = ?, updated_at = ? WHERE id = ?
    `).run(status, now, id);

    if (result.changes === 0) {
      return res.status(404).json({ success: false, error: 'Ticket not found' });
    }

    db.prepare(`
      INSERT INTO activity_timeline (id, ticket_id, type, details, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(`act_${Date.now()}`, id, 'STATUS_CHANGED', `Status changed to ${status}`, now);

    res.json({ success: true, status, updatedAt: now });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PATCH /api/tickets/:id/assignment - Assignment change
ticketsRouter.patch('/:id/assignment', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { assignedUserId } = req.body;

    const now = new Date().toISOString();
    const result = db.prepare(`
      UPDATE tickets SET assigned_user_id = ?, updated_at = ? WHERE id = ?
    `).run(assignedUserId || null, now, id);

    if (result.changes === 0) {
      return res.status(404).json({ success: false, error: 'Ticket not found' });
    }

    let userName = 'Unassigned';
    if (assignedUserId) {
      const u = db.prepare('SELECT name FROM users WHERE id = ?').get(assignedUserId) as { name: string } | undefined;
      userName = u ? u.name : assignedUserId;
    }

    db.prepare(`
      INSERT INTO activity_timeline (id, ticket_id, type, details, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(`act_${Date.now()}`, id, 'ASSIGNMENT_CHANGED', `Ticket assigned to ${userName}`, now);

    res.json({ success: true, assignedUserId, updatedAt: now });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/tickets/:id/comments - Add comment
ticketsRouter.post('/:id/comments', (req: Request, res: Response) => {
  try {
    const { id: ticketId } = req.params;
    const { content, authorId = 'usr_1' } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, error: 'Comment content cannot be empty' });
    }

    const commentId = `cmt_${Date.now()}`;
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO comments (id, ticket_id, author_id, content, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(commentId, ticketId, authorId, content.trim(), now);

    db.prepare('UPDATE tickets SET updated_at = ? WHERE id = ?').run(now, ticketId);

    const author = db.prepare('SELECT id, name, email, avatar FROM users WHERE id = ?').get(authorId) as any;

    db.prepare(`
      INSERT INTO activity_timeline (id, ticket_id, type, details, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(`act_${Date.now()}`, ticketId, 'COMMENT_ADDED', `${author?.name || 'User'} commented on ticket`, now);

    res.status(201).json({
      success: true,
      data: {
        id: commentId,
        ticketId,
        authorId,
        author,
        content: content.trim(),
        createdAt: now
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE /api/tickets/:id - Delete ticket
ticketsRouter.delete('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = db.prepare('DELETE FROM tickets WHERE id = ?').run(id);

    if (result.changes === 0) {
      return res.status(404).json({ success: false, error: 'Ticket not found' });
    }

    res.json({ success: true, message: `Ticket ${id} successfully deleted` });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});
