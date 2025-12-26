import { Router, Request, Response } from 'express';
import { kafkaClientManager } from '../kafka/client.js';

const router = Router({ mergeParams: true });

// List all topics
router.get('/', async (req: Request, res: Response) => {
    try {
        const { clusterId } = req.params;
        const admin = await kafkaClientManager.getAdmin(clusterId);

        const topics = await admin.listTopics();
        const metadata = await admin.fetchTopicMetadata({ topics });

        const topicsWithDetails = metadata.topics.map(topic => ({
            name: topic.name,
            partitions: topic.partitions.length,
            replicas: topic.partitions[0]?.replicas?.length || 0,
            internal: topic.name.startsWith('__'),
        }));

        res.json(topicsWithDetails);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Get topic details
router.get('/:topicName', async (req: Request, res: Response) => {
    try {
        const { clusterId, topicName } = req.params;
        const admin = await kafkaClientManager.getAdmin(clusterId);

        const metadata = await admin.fetchTopicMetadata({ topics: [topicName] });
        const topic = metadata.topics[0];

        if (!topic) {
            return res.status(404).json({ error: 'Topic not found' });
        }

        const partitions = topic.partitions.map(p => ({
            partition: p.partitionId,
            leader: p.leader,
            replicas: p.replicas,
            isr: p.isr,
        }));

        // Get topic configuration
        const configs = await admin.describeConfigs({
            resources: [{
                type: 2, // ResourceType.TOPIC
                name: topicName,
            }],
            includeSynonyms: false,
        });

        const configEntries = configs.resources[0]?.configEntries || [];
        const configuration = Object.fromEntries(
            configEntries
                .filter(entry => !entry.isDefault)
                .map(entry => [entry.configName, entry.configValue])
        );

        res.json({
            name: topicName,
            partitions,
            partitionCount: partitions.length,
            replicationFactor: partitions[0]?.replicas?.length || 0,
            configuration,
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Create topic
router.post('/', async (req: Request, res: Response) => {
    try {
        const { clusterId } = req.params;
        const { name, partitions = 1, replicationFactor = 1, config = {} } = req.body;

        if (!name) {
            return res.status(400).json({ error: 'Topic name is required' });
        }

        const admin = await kafkaClientManager.getAdmin(clusterId);

        await admin.createTopics({
            topics: [{
                topic: name,
                numPartitions: partitions,
                replicationFactor,
                configEntries: Object.entries(config).map(([name, value]) => ({
                    name,
                    value: String(value),
                })),
            }],
        });

        res.status(201).json({ message: 'Topic created successfully', name });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Delete topic
router.delete('/:topicName', async (req: Request, res: Response) => {
    try {
        const { clusterId, topicName } = req.params;
        const admin = await kafkaClientManager.getAdmin(clusterId);

        await admin.deleteTopics({ topics: [topicName] });

        res.json({ message: 'Topic deleted successfully', name: topicName });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Update topic partitions
router.patch('/:topicName/partitions', async (req: Request, res: Response) => {
    try {
        const { clusterId, topicName } = req.params;
        const { partitions } = req.body;

        if (!partitions || partitions < 1) {
            return res.status(400).json({ error: 'Invalid partition count' });
        }

        const admin = await kafkaClientManager.getAdmin(clusterId);

        await admin.createPartitions({
            topicPartitions: [{
                topic: topicName,
                count: partitions,
            }],
        });

        res.json({ message: 'Partitions updated successfully', topicName, partitions });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Update topic configuration
router.patch('/:topicName/config', async (req: Request, res: Response) => {
    try {
        const { clusterId, topicName } = req.params;
        const { config } = req.body;

        if (!config || typeof config !== 'object') {
            return res.status(400).json({ error: 'Invalid configuration' });
        }

        const admin = await kafkaClientManager.getAdmin(clusterId);

        await admin.alterConfigs({
            validateOnly: false,
            resources: [{
                type: 2, // ResourceType.TOPIC
                name: topicName,
                configEntries: Object.entries(config).map(([name, value]) => ({
                    name,
                    value: String(value),
                })),
            }],
        });

        res.json({ message: 'Configuration updated successfully', topicName });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
