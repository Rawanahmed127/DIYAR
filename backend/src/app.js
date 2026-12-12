import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import 'dotenv/config';
import { UPLOAD_DIR } from './utils/images.js';
import { errorHandler } from './utils/http.js';

import auth from './routes/auth.js';
import account from './routes/account.js';
import properties, { favoritesRouter } from './routes/properties.js';
import owner from './routes/owner.js';
import admin from './routes/admin.js';
import inquiries from './routes/inquiries.js';
import misc from './routes/misc.js';
import { viewings, notifications, savedSearches } from './routes/buyer.js';

const app = express();
app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: (process.env.CLIENT_URL || 'http://localhost:5173').split(','), credentials: true }));
app.use(express.json({ limit: '60mb' })); // الصور بتتبعت base64 من الفرونت
app.use(morgan('dev'));
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 60, standardHeaders: true, legacyHeaders: false, message: { error: 'محاولات كتير، جرّبي بعد شوية' } });

app.use('/api/auth', authLimiter, auth);
app.use('/api/account', account);
app.use('/api/properties', properties);
app.use('/api/favorites', favoritesRouter);
app.use('/api/owner', owner);
app.use('/api/admin', admin);
app.use('/api/inquiries', inquiries);
app.use('/api/viewings', viewings);
app.use('/api/notifications', notifications);
app.use('/api/saved-searches', savedSearches);
app.use('/api', misc);

app.use('/api', (_req, res) => res.status(404).json({ error: 'المسار غير موجود' }));
app.use(errorHandler);
export default app;
