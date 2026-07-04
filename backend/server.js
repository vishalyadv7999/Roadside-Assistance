import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import http from 'http';
import { corsOptions } from './config/corsOptions.js';
import connectDB from './config/db.js';
import validateEnv from './config/validateEnv.js';
import errorHandler from './middleware/errorMiddleware.js';
import sanitizeBody from './middleware/sanitizeMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import complaintRoutes from './routes/complaintRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import historyRoutes from './routes/historyRoutes.js';
import invoiceRoutes from './routes/invoiceRoutes.js';
import partnerRoutes from './routes/partnerRoutes.js';
import requestRoutes from './routes/requestRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import vehicleRoutes from './routes/vehicleRoutes.js';
import configureSocket from './sockets/index.js';

dotenv.config();
validateEnv();

const app = express();
const server = http.createServer(app);
const io = configureSocket(server);
app.set('io', io);

const PORT = process.env.PORT || 5000;

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many requests, please try again later' },
});

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: '100kb' }));
app.use(sanitizeBody);
app.use('/api', apiLimiter);

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/partners', partnerRoutes);

app.use(errorHandler);

await connectDB();

server.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});

export { app, io, server };
