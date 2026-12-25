import path from 'node:path';
import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import routes from './routes.js';
import { errorHandler, notFound } from './middleware/errors.js';

const app = express();

app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: '100kb' }));
app.use(
  '/uploads',
  express.static(path.resolve(config.uploadDir), {
    setHeaders: (res) => res.set('X-Content-Type-Options', 'nosniff'),
  })
);
app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

export default app;
