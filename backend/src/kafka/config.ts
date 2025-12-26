import dotenv from 'dotenv';

dotenv.config();

export const config = {
    port: parseInt(process.env.PORT || '3001', 10),
    wsPort: parseInt(process.env.WS_PORT || '3002', 10),
    kafka: {
        brokers: process.env.KAFKA_BROKERS?.split(',') || ['localhost:9092'],
        clientId: process.env.KAFKA_CLIENT_ID || 'kafka-ui',
        requestTimeout: parseInt(process.env.KAFKA_REQUEST_TIMEOUT || '30000', 10),
        retry: {
            initialRetryTime: parseInt(process.env.KAFKA_RETRY_INITIAL_RETRY_TIME || '300', 10),
            retries: parseInt(process.env.KAFKA_RETRY_RETRIES || '8', 10),
        },
        sasl: process.env.KAFKA_SASL_MECHANISM ? {
            mechanism: process.env.KAFKA_SASL_MECHANISM,
            username: process.env.KAFKA_SASL_USERNAME,
            password: process.env.KAFKA_SASL_PASSWORD,
        } : undefined,
        ssl: process.env.KAFKA_SSL_ENABLED === 'true' ? {
            enabled: true,
            rejectUnauthorized: process.env.KAFKA_SSL_REJECT_UNAUTHORIZED !== 'false',
            ca: process.env.KAFKA_SSL_CA,
            cert: process.env.KAFKA_SSL_CERT,
            key: process.env.KAFKA_SSL_KEY,
        } : undefined,
    },
    kafkaConnect: {
        url: process.env.KAFKA_CONNECT_URL || 'http://localhost:8083',
    },
    schemaRegistry: {
        url: process.env.SCHEMA_REGISTRY_URL || 'http://localhost:8081',
    },
    cors: {
        origins: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:5173'],
    },
};
