import { Router, Request, Response } from 'express';

const router = Router();

// In-memory storage for cluster configurations
// In production, this should be persisted to database
const clusterConfigs = new Map<string, any>();

// Initialize with default cluster from env
clusterConfigs.set('default', {
    id: 'default',
    name: 'Default Cluster',
    brokers: process.env.KAFKA_BROKERS || 'localhost:9092',
    clientId: process.env.KAFKA_CLIENT_ID || 'kafka-ui',
    sasl: process.env.KAFKA_SASL_MECHANISM ? {
        mechanism: process.env.KAFKA_SASL_MECHANISM,
        username: process.env.KAFKA_SASL_USERNAME,
        password: process.env.KAFKA_SASL_PASSWORD,
    } : undefined,
    ssl: process.env.KAFKA_SSL_ENABLED === 'true' ? {
        enabled: true,
    } : undefined,
});

// Get all cluster configurations
router.get('/', (_req: Request, res: Response) => {
    const clusters = Array.from(clusterConfigs.values());
    res.json(clusters);
});

// Get specific cluster configuration
router.get('/:clusterId', (req: Request, res: Response) => {
    const { clusterId } = req.params;
    const cluster = clusterConfigs.get(clusterId);

    if (!cluster) {
        return res.status(404).json({ error: 'Cluster not found' });
    }

    res.json(cluster);
});

// Save/update cluster configuration
router.post('/', (req: Request, res: Response) => {
    try {
        const { id, name, brokers, clientId, sasl, ssl } = req.body;

        if (!id || !name || !brokers) {
            return res.status(400).json({
                error: 'Missing required fields: id, name, brokers'
            });
        }

        const clusterConfig = {
            id,
            name,
            brokers,
            clientId: clientId || 'kafka-ui',
            sasl,
            ssl,
            updatedAt: new Date().toISOString(),
        };

        clusterConfigs.set(id, clusterConfig);

        res.json({
            success: true,
            message: 'Cluster configuration saved',
            cluster: clusterConfig,
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Delete cluster configuration
router.delete('/:clusterId', (req: Request, res: Response) => {
    const { clusterId } = req.params;

    if (clusterId === 'default') {
        return res.status(400).json({
            error: 'Cannot delete default cluster'
        });
    }

    const deleted = clusterConfigs.delete(clusterId);

    if (!deleted) {
        return res.status(404).json({ error: 'Cluster not found' });
    }

    res.json({ success: true, message: 'Cluster deleted' });
});

// Export for use in other modules
export function getClusterConfig(clusterId: string) {
    return clusterConfigs.get(clusterId);
}

export default router;
