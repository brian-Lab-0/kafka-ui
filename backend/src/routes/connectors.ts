import { Router, Request, Response } from 'express';
import axios from 'axios';
import { config } from '../kafka/config.js';

const router = Router({ mergeParams: true });

const connectUrl = config.kafkaConnect.url;

// List all connectors
router.get('/', async (_req: Request, res: Response) => {
    try {
        const response = await axios.get(`${connectUrl}/connectors`);
        const connectors = response.data;

        // Get status for each connector
        const connectorsWithStatus = await Promise.all(
            connectors.map(async (name: string) => {
                try {
                    const statusResponse = await axios.get(`${connectUrl}/connectors/${name}/status`);
                    return {
                        name,
                        ...statusResponse.data,
                    };
                } catch (error) {
                    return {
                        name,
                        state: 'UNKNOWN',
                        error: 'Could not fetch status',
                    };
                }
            })
        );

        res.json(connectorsWithStatus);
    } catch (error: any) {
        if (error.code === 'ECONNREFUSED') {
            return res.status(503).json({
                error: 'Kafka Connect is not available',
                url: connectUrl,
            });
        }
        res.status(500).json({ error: error.message });
    }
});

// Get connector details
router.get('/:connectorName', async (req: Request, res: Response) => {
    try {
        const { connectorName } = req.params;

        const [configResponse, statusResponse] = await Promise.all([
            axios.get(`${connectUrl}/connectors/${connectorName}`),
            axios.get(`${connectUrl}/connectors/${connectorName}/status`),
        ]);

        res.json({
            config: configResponse.data,
            status: statusResponse.data,
        });
    } catch (error: any) {
        if (error.response?.status === 404) {
            return res.status(404).json({ error: 'Connector not found' });
        }
        res.status(500).json({ error: error.message });
    }
});

// Create connector
router.post('/', async (req: Request, res: Response) => {
    try {
        const { name, config } = req.body;

        if (!name || !config) {
            return res.status(400).json({ error: 'Name and config are required' });
        }

        const response = await axios.post(`${connectUrl}/connectors`, {
            name,
            config: {
                ...config,
                'connector.class': config['connector.class'],
                'tasks.max': config['tasks.max'] || '1',
            },
        });

        res.status(201).json(response.data);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Update connector configuration
router.put('/:connectorName/config', async (req: Request, res: Response) => {
    try {
        const { connectorName } = req.params;
        const config = req.body;

        const response = await axios.put(
            `${connectUrl}/connectors/${connectorName}/config`,
            config
        );

        res.json(response.data);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Restart connector
router.post('/:connectorName/restart', async (req: Request, res: Response) => {
    try {
        const { connectorName } = req.params;

        await axios.post(`${connectUrl}/connectors/${connectorName}/restart`);

        res.json({ message: 'Connector restarted successfully', connectorName });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Pause connector
router.post('/:connectorName/pause', async (req: Request, res: Response) => {
    try {
        const { connectorName } = req.params;

        await axios.put(`${connectUrl}/connectors/${connectorName}/pause`);

        res.json({ message: 'Connector paused successfully', connectorName });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Resume connector
router.post('/:connectorName/resume', async (req: Request, res: Response) => {
    try {
        const { connectorName } = req.params;

        await axios.put(`${connectUrl}/connectors/${connectorName}/resume`);

        res.json({ message: 'Connector resumed successfully', connectorName });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Delete connector
router.delete('/:connectorName', async (req: Request, res: Response) => {
    try {
        const { connectorName } = req.params;

        await axios.delete(`${connectUrl}/connectors/${connectorName}`);

        res.json({ message: 'Connector deleted successfully', connectorName });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
