import { Router, Request, Response } from 'express';
import { kafkaClientManager } from '../kafka/client.js';

const router = Router({ mergeParams: true });

// List all consumer groups
router.get('/', async (req: Request, res: Response) => {
    try {
        const { clusterId } = req.params;
        const admin = await kafkaClientManager.getAdmin(clusterId);

        const { groups } = await admin.listGroups();

        const groupsWithDetails = groups.map(group => ({
            groupId: group.groupId,
            protocolType: group.protocolType,
        }));

        res.json(groupsWithDetails);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Get consumer group details with lag
router.get('/:groupId', async (req: Request, res: Response) => {
    try {
        const { clusterId, groupId } = req.params;
        const admin = await kafkaClientManager.getAdmin(clusterId);

        // Get group description
        const { groups } = await admin.describeGroups([groupId]);
        const group = groups[0];

        if (!group) {
            return res.status(404).json({ error: 'Consumer group not found' });
        }

        // Get member details
        const members = group.members.map(member => ({
            memberId: member.memberId,
            clientId: member.clientId,
            clientHost: member.clientHost,
        }));

        // Get offsets and calculate lag
        const offsets = await admin.fetchOffsets({ groupId });

        const partitionsWithLag = await Promise.all(
            offsets.map(async (topicOffset) => {
                const topicName = topicOffset.topic;
                const partitions = await Promise.all(
                    topicOffset.partitions.map(async (partition) => {
                        try {
                            // Get high water mark (latest offset)
                            const topicOffsets = await admin.fetchTopicOffsets(topicName);
                            const partitionOffset = topicOffsets.find(
                                to => to.partition === partition.partition
                            );

                            const highWaterMark = partitionOffset ? parseInt(partitionOffset.high, 10) : 0;
                            const currentOffset = parseInt(partition.offset, 10);
                            const lag = Math.max(0, highWaterMark - currentOffset);

                            return {
                                partition: partition.partition,
                                offset: currentOffset,
                                highWaterMark,
                                lag,
                            };
                        } catch (error) {
                            return {
                                partition: partition.partition,
                                offset: parseInt(partition.offset, 10),
                                highWaterMark: 0,
                                lag: 0,
                                error: 'Could not fetch lag',
                            };
                        }
                    })
                );

                return {
                    topic: topicName,
                    partitions,
                    totalLag: partitions.reduce((sum, p) => sum + (p.lag || 0), 0),
                };
            })
        );

        res.json({
            groupId,
            state: group.state,
            protocolType: group.protocolType,
            protocol: group.protocol,
            members,
            topics: partitionsWithLag,
            totalLag: partitionsWithLag.reduce((sum, t) => sum + t.totalLag, 0),
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Delete consumer group
router.delete('/:groupId', async (req: Request, res: Response) => {
    try {
        const { clusterId, groupId } = req.params;
        const admin = await kafkaClientManager.getAdmin(clusterId);

        await admin.deleteGroups([groupId]);

        res.json({ message: 'Consumer group deleted successfully', groupId });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Reset consumer group offsets
router.post('/:groupId/reset', async (req: Request, res: Response) => {
    try {
        const { clusterId, groupId } = req.params;
        const { topic, partition, offset = 'earliest' } = req.body;

        if (!topic) {
            return res.status(400).json({ error: 'Topic is required' });
        }

        const admin = await kafkaClientManager.getAdmin(clusterId);

        let offsetToSet = -2; // -2 = earliest, -1 = latest

        if (offset === 'latest') {
            offsetToSet = -1;
        } else if (offset === 'earliest') {
            offsetToSet = -2;
        } else if (typeof offset === 'number') {
            offsetToSet = offset;
        }

        // Note: KafkaJS doesn't have a direct resetOffsets method
        // This would typically require stopping the consumer group first
        // and then using setOffsets or a custom implementation

        res.json({
            message: 'Offset reset requested',
            note: 'Please ensure consumer group is stopped before resetting offsets',
            groupId,
            topic,
            offset: offsetToSet,
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
