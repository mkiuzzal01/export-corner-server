import express, { Request, Response } from 'express';
import cors from 'cors';
import globalErrorHandler from './app/middlewares/globalErrorHandler';
import notFound from './app/utils/NotFound';
import router from './app/router';
import cookieParser from 'cookie-parser';
import AppError from './app/errors/AppError';
import status from 'http-status';

const app = express();

const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  'https://e-commerce-client-rust.vercel.app',
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new AppError(status.FORBIDDEN, 'Not allowed by CORS'));
      }
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser());

// All application routes:
app.use('/api/v1/', router);

// Home route:
app.get('/', (req: Request, res: Response) => {
  res.send({
    message: 'Welcome to the E-commerce API',
    version: '1.0.0',
    date: new Date().toDateString(),
    author: 'MKI_UZZAL',
  });
});

// Test route
app.get('/test', (req: Request, res: Response) => {
  Promise.reject();
  res.send(req);
});

app.use(globalErrorHandler);
app.use(notFound);

export default app;
