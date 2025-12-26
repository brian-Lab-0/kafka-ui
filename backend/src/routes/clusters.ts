import { Router, Request, Response } from 'express';
import { kafkaClientManager } from '../kafka/client.js';

const router = Router();

// List all configured clusters
router.get('/', async (_req: Request, res: Response) => {
    try {
        // For now, return a single default cluster
        // In production, this would come from a database or config
        const clusters = [{
            id: 'default',
            name: 'Local Kafka Cluster',
            bootstrapServers: process.env.KAFKA_BROKERS || 'localhost:9092',
            status: 'connected',
        }];
        res.json(clusters);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Get cluster details
router.get('/:clusterId', async (req: Request, res: Response) => {
    try {
        const { clusterId } = req.params;
        const admin = await kafkaClientManager.getAdmin(clusterId);

        const cluster = await admin.describeCluster();
        const brokers = cluster.brokers.map(broker => ({
            id: broker.nodeId,
            host: broker.host,
            port: broker.port,
            rack: broker.rack || null,
        }));

        res.json({
            id: clusterId,
            name: `Kafka Cluster ${clusterId}`,
            controller: cluster.controller,
            clusterId: cluster.clusterId,
            brokers,
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Get cluster brokers
router.get('/:clusterId/brokers', async (req: Request, res: Response) => {
    try {
        const { clusterId } = req.params;
        const admin = await kafkaClientManager.getAdmin(clusterId);

        const cluster = await admin.describeCluster();
        const brokers = cluster.brokers.map(broker => ({
            id: broker.nodeId,
            host: broker.host,
            port: broker.port,
            rack: broker.rack || null,
        }));

        res.json(brokers);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Get cluster metrics
router.get('/:clusterId/metrics', async (req: Request, res: Response) => {
    try {
        const { clusterId } = req.params;
        const admin = await kafkaClientManager.getAdmin(clusterId);

        const topics = await admin.listTopics();
        const groups = await admin.listGroups();

        res.json({
            topicCount: topics.length,
            consumerGroupCount: groups.groups.length,
            timestamp: new Date().toISOString(),
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Test cluster connection
router.post('/:clusterId/test', async (req: Request, res: Response) => {
    try {
        const { clusterId } = req.params;
        const isConnected = await kafkaClientManager.testConnection(clusterId);

        res.json({
            connected: isConnected,
            timestamp: new Date().toISOString(),
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
