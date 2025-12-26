import { Kafka, Admin, logLevel } from 'kafkajs';
import { config } from './config.js';
import { getClusterConfig } from '../routes/cluster-configs.js';

class KafkaClientManager {
    private clients: Map<string, Kafka> = new Map();
    private admins: Map<string, Admin> = new Map();

    private getKafkaClient(clusterId: string): Kafka {
        if (!this.clients.has(clusterId)) {
            // Get cluster configuration
            const clusterConfig = getClusterConfig(clusterId);

            if (!clusterConfig) {
                // Fallback to default env configuration
                const brokers = config.kafka.brokers;
                console.log(`Cluster ${clusterId} not found, using default config:`, brokers);

                const kafka = new Kafka({
                    clientId: config.kafka.clientId,
                    brokers,
                    retry: config.kafka.retry,
                    requestTimeout: config.kafka.requestTimeout,
                    logLevel: logLevel.ERROR,
                    sasl: config.kafka.sasl as any,
                    ssl: config.kafka.ssl as any,
                });

                this.clients.set(clusterId, kafka);
                return kafka;
            }

            // Use cluster-specific configuration
            const brokers = Array.isArray(clusterConfig.brokers)
                ? clusterConfig.brokers
                : clusterConfig.brokers.split(',').map((b: string) => b.trim());

            console.log(`Creating Kafka client for cluster ${clusterId}:`, brokers);

            const kafkaConfig: any = {
                clientId: clusterConfig.clientId || 'kafka-ui',
                brokers,
                retry: config.kafka.retry,
                requestTimeout: config.kafka.requestTimeout,
                logLevel: logLevel.ERROR,
            };

            // Add SASL if configured
            if (clusterConfig.sasl && clusterConfig.sasl.username) {
                kafkaConfig.sasl = {
                    mechanism: clusterConfig.sasl.mechanism || 'plain',
                    username: clusterConfig.sasl.username,
                    password: clusterConfig.sasl.password,
                };
            }

            // Add SSL if configured
            if (clusterConfig.ssl && clusterConfig.ssl.enabled) {
                kafkaConfig.ssl = {
                    rejectUnauthorized: false, // For self-signed certs
                };
            }

            const kafka = new Kafka(kafkaConfig);
            this.clients.set(clusterId, kafka);
        }

        return this.clients.get(clusterId)!;
    }

    async getClient(clusterId: string = 'default'): Promise<Kafka> {
        return this.getKafkaClient(clusterId);
    }

    async getAdmin(clusterId: string = 'default'): Promise<Admin> {
        if (!this.admins.has(clusterId)) {
            const client = this.getKafkaClient(clusterId);
            const admin = client.admin();
            await admin.connect();
            this.admins.set(clusterId, admin);
        }

        return this.admins.get(clusterId)!;
    }

    async testConnection(clusterId: string = 'default'): Promise<boolean> {
        try {
            const admin = await this.getAdmin(clusterId);
            await admin.listTopics();
            return true;
        } catch (error) {
            return false;
        }
    }

    async disconnect(clusterId: string = 'default'): Promise<void> {
        const admin = this.admins.get(clusterId);
        if (admin) {
            await admin.disconnect();
            this.admins.delete(clusterId);
        }
    }

    async disconnectAll(): Promise<void> {
        const promises = Array.from(this.admins.values()).map(admin => admin.disconnect());
        await Promise.all(promises);
        this.admins.clear();
    }
}

export const kafkaClientManager = new KafkaClientManager();
