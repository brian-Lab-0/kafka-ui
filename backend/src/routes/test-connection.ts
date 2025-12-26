import { Router, Request, Response } from 'express';
import { Kafka } from 'kafkajs';

const router = Router();

// Test a Kafka connection with provided configuration
router.post('/test', async (req: Request, res: Response) => {
    try {
        const { brokers, clientId, sasl, ssl } = req.body;

        if (!brokers) {
            return res.status(400).json({
                success: false,
                error: 'Bootstrap servers are required'
            });
        }

        // Parse brokers (comma-separated string to array)
        const brokerList = brokers.split(',').map((b: string) => b.trim());

        // Build Kafka configuration
        const kafkaConfig: any = {
            clientId: clientId || 'kafka-ui-test',
            brokers: brokerList,
            connectionTimeout: 5000,
            requestTimeout: 5000,
        };

        // Add SASL if provided
        if (sasl && sasl.username && sasl.password) {
            kafkaConfig.sasl = {
                mechanism: sasl.mechanism || 'plain',
                username: sasl.username,
                password: sasl.password,
            };
        }

        // Add SSL if enabled
        if (ssl && ssl.enabled) {
            kafkaConfig.ssl = {
                rejectUnauthorized: false, // For self-signed certificates
            };
        }

        console.log('Testing Kafka connection to:', brokerList);

        // Create a temporary Kafka client
        const kafka = new Kafka(kafkaConfig);
        const admin = kafka.admin();

        try {
            // Try connecting with timeout
            await Promise.race([
                admin.connect(),
                new Promise((_, reject) =>
                    setTimeout(() => reject(new Error('Connection timeout after 5 seconds')), 5000)
                )
            ]);

            // Get cluster info to verify connection
            const cluster = await admin.describeCluster();

            await admin.disconnect();

            return res.json({
                success: true,
                message: 'Successfully connected to Kafka cluster',
                details: {
                    brokerCount: cluster.brokers.length,
                    brokers: cluster.brokers.map(b => `${b.host}:${b.port}`),
                    clusterId: cluster.clusterId,
                }
            });

        } catch (connectError: any) {
            await admin.disconnect().catch(() => { });

            // Parse error to provide helpful message
            let errorMessage = connectError.message;
            let errorType = 'CONNECTION_ERROR';

            if (connectError.message.includes('ECONNREFUSED')) {
                errorMessage = 'Connection refused. Verify the broker address and ensure Kafka is running.';
                errorType = 'CONNECTION_REFUSED';
            } else if (connectError.message.includes('timeout')) {
                errorMessage = 'Connection timeout. Check network connectivity and firewall rules.';
                errorType = 'TIMEOUT';
            } else if (connectError.message.includes('SASL')) {
                errorMessage = 'SASL authentication failed. Verify username and password.';
                errorType = 'AUTH_FAILED';
            } else if (connectError.message.includes('SSL')) {
                errorMessage = 'SSL/TLS connection failed. Verify SSL configuration.';
                errorType = 'SSL_ERROR';
            }

            return res.json({
                success: false,
                error: errorMessage,
                errorType,
                originalError: connectError.message,
            });
        }

    } catch (error: any) {
        console.error('Connection test error:', error);
        return res.status(500).json({
            success: false,
            error: 'Failed to test connection',
            details: error.message,
        });
    }
});

export default router;
