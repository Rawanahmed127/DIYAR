import { query } from '../config/db.js';
export const notify = (userId, { type = 'system', title, body = '', link = null }) =>
  query('INSERT INTO notifications (user_id, type, title, body, link) VALUES (?,?,?,?,?)', [userId, type, title, body, link]).catch((e) => console.error('notify', e.message));
