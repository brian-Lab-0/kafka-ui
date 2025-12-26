import { Router, Request, Response } from 'express';
import { kafkaClientManager } from '../kafka/client.js';
import { config } from '../kafka/config.js';
import axios from 'axios';

const router = Router();

// Health check endpoint for all services
router.get('/:clusterId', async (req: Request, res: Response) => {
    try {
        const { clusterId } = req.params;
        const health: any = {
            cluster: clusterId,
            timestamp: new Date().toISOString(),
            services: {},
        };

        // Test Kafka connection
        try {
            const isKafkaConnected = await kafkaClientManager.testConnection(clusterId);
            const admin = await kafkaClientManager.getAdmin(clusterId);
            const cluster = await admin.describeCluster();

            health.services.kafka = {
                status: isKafkaConnected ? 'healthy' : 'unhealthy',
                brokers: config.kafka.brokers,
                connected: isKafkaConnected,
                brokerCount: cluster.brokers.length,
            };
        } catch (error: any) {
            health.services.kafka = {
                status: 'unhealthy',
                brokers: config.kafka.brokers,
                connected: false,
                error: error.message,
            };
        }

        // Test Kafka Connect
        try {
            const connectResponse = await axios.get(`${config.kafkaConnect.url}/connectors`, {
                timeout: 3000,
            });
            health.services.kafkaConnect = {
                status: 'healthy',
                url: config.kafkaConnect.url,
                connected: true,
                connectorCount: connectResponse.data.length,
            };
        } catch (error: any) {
            health.services.kafkaConnect = {
                status: 'unavailable',
                url: config.kafkaConnect.url,
                connected: false,
                error: error.code === 'ECONNREFUSED' ? 'Connection refused' : error.message,
            };
        }

        // Test Schema Registry
        try {
            const registryResponse = await axios.get(`${config.schemaRegistry.url}/subjects`, {
                timeout: 3000,
            });
            health.services.schemaRegistry = {
                status: 'healthy',
                url: config.schemaRegistry.url,
                connected: true,
                schemaCount: registryResponse.data.length,
            };
        } catch (error: any) {
            health.services.schemaRegistry = {
                status: 'unavailable',
                url: config.schemaRegistry.url,
                connected: false,
                error: error.code === 'ECONNREFUSED' ? 'Connection refused' : error.message,
            };
        }

        // Overall health status
        const kafkaHealthy = health.services.kafka.status === 'healthy';
        health.overall = kafkaHealthy ? 'healthy' : 'unhealthy';
        health.message = kafkaHealthy
            ? 'Kafka cluster is accessible'
            : 'Cannot connect to Kafka cluster';

        res.json(health);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
