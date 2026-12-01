import path from 'node:path';
import cookieParser from 'cookie-parser';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { config } from './config/env.js';
import { corsMiddleware } from './config/cors.js';
import { swaggerDocument } from './config/swagger.js';
import { apiRateLimiter } from './middleware/rateLimit.middleware.js';
import { errorMiddleware } from './middleware/error.middleware.js';
import { httpLoggerMiddleware } from './middleware/httpLogger.middleware.js';
import { notFoundMiddleware } from './middleware/notFound.middleware.js';
import { requestIdMiddleware } from './middleware/requestId.middleware.js';
import { securityMiddlewares } from './middleware/security.middleware.js';
import adminRouter from './modules/admin/admin.route.js';
import authRouter from './modules/auth/auth.route.js';
import customersRouter from './modules/customers/customers.route.js';
import dashboardRouter from './modules/dashboard/dashboard.route.js';
import healthRouter from './modules/health/health.route.js';
import ordersRouter from './modules/orders/orders.route.js';
import productsRouter from './modules/products/products.route.js';
import reportsRouter from './modules/reports/reports.route.js';
import usersRouter from './modules/users/users.route.js';
import wholesalersRouter from './modules/wholesalers/wholesalers.route.js';

const app = express();

app.disable('x-powered-by');

app.set('trust proxy', 1);

app.use(requestIdMiddleware);

app.use(httpLoggerMiddleware);

app.use(express.json({ limit: '1mb' }));

app.use(express.urlencoded({ extended: true, limit: '1mb' }));

app.use(cookieParser(config.cookieSecret));

app.use(corsMiddleware);

app.use(...securityMiddlewares);

app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Service is live',
    statusCode: 200,
    data: { status: 'ok', uptimeSeconds: Math.floor(process.uptime()) },
  });
});

app.use(apiRateLimiter);

app.use(config.apiPrefix, healthRouter);

app.use(`${config.apiPrefix}/auth`, authRouter);

app.use(`${config.apiPrefix}/users`, usersRouter);

app.use(`${config.apiPrefix}/admin`, adminRouter);

app.use(`${config.apiPrefix}/wholesalers`, wholesalersRouter);

app.use(`${config.apiPrefix}/customers`, customersRouter);

app.use(`${config.apiPrefix}/products`, productsRouter);

app.use(`${config.apiPrefix}/orders`, ordersRouter);

app.use(`${config.apiPrefix}/reports`, reportsRouter);

app.use(`${config.apiPrefix}/dashboard`, dashboardRouter);

app.use(notFoundMiddleware);

app.use(errorMiddleware);

export { app };

export default app;
