import { Router, Request, Response } from 'express';
import { kafkaClientManager } from '../kafka/client.js';

const router = Router({ mergeParams: true });

// Browse messages from a topic
router.get('/', async (req: Request, res: Response) => {
    try {
        const { clusterId, topicName } = req.params;
        const {
            partition = '0',
            offset = 'latest',
            limit = '50',
            searchKey,
            searchValue,
        } = req.query;

        const client = await kafkaClientManager.getClient(clusterId);
        const consumer = client.consumer({ groupId: `kafka-ui-browser-${Date.now()}` });

        await consumer.connect();

        const messages: any[] = [];
        let messageCount = 0;
        const maxMessages = parseInt(limit as string, 10);

        await consumer.subscribe({ topic: topicName, fromBeginning: offset === 'earliest' });

        await consumer.run({
            autoCommit: false,
            eachMessage: async ({ message, partition: msgPartition }) => {
                if (messageCount >= maxMessages) {
                    await consumer.stop();
                    return;
                }

                const key = message.key?.toString();
                const value = message.value?.toString();

                // Apply filters if provided
                if (searchKey && (!key || !key.includes(searchKey as string))) {
                    return;
                }
                if (searchValue && (!value || !value.includes(searchValue as string))) {
                    return;
                }

                messages.push({
                    partition: msgPartition,
                    offset: message.offset,
                    timestamp: message.timestamp,
                    key,
                    value,
                    headers: message.headers ? Object.fromEntries(
                        Object.entries(message.headers).map(([k, v]) => [k, v?.toString()])
                    ) : {},
                });

                messageCount++;
            },
        });

        // Wait a bit for messages to be consumed
        await new Promise(resolve => setTimeout(resolve, 2000));
        await consumer.disconnect();

        res.json({ messages, count: messages.length });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Publish message(s) to a topic
router.post('/', async (req: Request, res: Response) => {
    try {
        const { clusterId, topicName } = req.params;
        const { key, value, headers, partition } = req.body;

        if (!value) {
            return res.status(400).json({ error: 'Message value is required' });
        }

        const client = await kafkaClientManager.getClient(clusterId);
        const producer = client.producer();

        await producer.connect();

        const message: any = {
            value: typeof value === 'string' ? value : JSON.stringify(value),
        };

        if (key) {
            message.key = typeof key === 'string' ? key : JSON.stringify(key);
        }

        if (headers) {
            message.headers = headers;
        }

        if (partition !== undefined) {
            message.partition = partition;
        }

        await producer.send({
            topic: topicName,
            messages: [message],
        });

        await producer.disconnect();

        res.status(201).json({ message: 'Message published successfully' });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Search messages
router.get('/search', async (req: Request, res: Response) => {
    try {
        // This endpoint uses the same logic as GET / with search parameters
        // Redirect to main endpoint with search params
        const { clusterId, topicName } = req.params;
        const queryString = new URLSearchParams(req.query as any).toString();
        res.redirect(`/api/clusters/${clusterId}/topics/${topicName}/messages?${queryString}`);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
