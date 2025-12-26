import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer } from 'ws';
import { config } from './kafka/config.js';
import { kafkaClientManager } from './kafka/client.js';
import clustersRouter from './routes/clusters.js';
import topicsRouter from './routes/topics.js';
import messagesRouter from './routes/messages.js';
import consumersRouter from './routes/consumers.js';
import connectorsRouter from './routes/connectors.js';
import schemasRouter from './routes/schemas.js';
import healthRouter from './routes/health.js';
import testConnectionRouter from './routes/test-connection.js';
import diagnosticsRouter from './routes/connection-diagnostics.js';
import clusterConfigsRouter from './routes/cluster-configs.js';
import { setupMetricsWebSocket } from './websocket/metrics.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(cors({
    origin: config.cors.origins,
    credentials: true,
}));
app.use(express.json({ limit: '10mb' }));

// Request logging
app.use((req: Request, _res: Response, next: NextFunction) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Health check
app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/clusters', clustersRouter);
app.use('/api/clusters/:clusterId/topics', topicsRouter);
app.use('/api/clusters/:clusterId/topics/:topicName/messages', messagesRouter);
app.use('/api/clusters/:clusterId/consumer-groups', consumersRouter);
app.use('/api/clusters/:clusterId/connectors', connectorsRouter);
app.use('/api/clusters/:clusterId/schemas', schemasRouter);
app.use('/api/health', healthRouter);
app.use('/api/test-connection', testConnectionRouter);
app.use('/api/diagnostics', diagnosticsRouter);
app.use('/api/cluster-configs', clusterConfigsRouter);

// Serve frontend static files in production
if (process.env.NODE_ENV === 'production') {
    const frontendPath = path.join(__dirname, '../../frontend/dist');
    app.use(express.static(frontendPath));

    // Handle client-side routing - serve index.html for all non-API routes
    app.get('*', (req, res) => {
        if (!req.path.startsWith('/api')) {
            res.sendFile(path.join(frontendPath, 'index.html'));
        }
    });
}

// Error handling
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Error:', err);
    res.status(500).json({
        error: err.message || 'Internal server error',
        timestamp: new Date().toISOString(),
    });
});

// Start HTTP server
const server = app.listen(config.port, () => {
    console.log(`🚀 Kafka UI Backend running on port ${config.port}`);
    console.log(`📡 WebSocket server will run on port ${config.wsPort}`);
    console.log(`🔗 Kafka brokers: ${config.kafka.brokers.join(', ')}`);
});

// Start WebSocket server
const wss = new WebSocketServer({ port: config.wsPort });
setupMetricsWebSocket(wss);

// Graceful shutdown
process.on('SIGTERM', async () => {
    console.log('SIGTERM received, shutting down gracefully...');
    server.close();
    wss.close();
    await kafkaClientManager.disconnectAll();
    process.exit(0);
});

process.on('SIGINT', async () => {
    console.log('SIGINT received, shutting down gracefully...');
    server.close();
    wss.close();
    await kafkaClientManager.disconnectAll();
    process.exit(0);
});

export default app;
