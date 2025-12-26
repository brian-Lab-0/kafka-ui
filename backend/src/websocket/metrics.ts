import { WebSocketServer, WebSocket } from 'ws';
import { kafkaClientManager } from '../kafka/client.js';

interface MetricsMessage {
    type: 'subscribe' | 'unsubscribe';
    clusterId?: string;
}

const activeConnections = new Map<WebSocket, NodeJS.Timeout>();

export function setupMetricsWebSocket(wss: WebSocketServer): void {
    wss.on('connection', (ws: WebSocket) => {
        console.log('WebSocket client connected');

        ws.on('message', async (data: Buffer) => {
            try {
                const message: MetricsMessage = JSON.parse(data.toString());

                if (message.type === 'subscribe') {
                    const clusterId = message.clusterId || 'default';

                    // Start sending metrics every 3 seconds
                    const interval = setInterval(async () => {
                        try {
                            const admin = await kafkaClientManager.getAdmin(clusterId);

                            const topics = await admin.listTopics();
                            const groups = await admin.listGroups();
                            const cluster = await admin.describeCluster();

                            const metrics = {
                                type: 'metrics',
                                timestamp: new Date().toISOString(),
                                data: {
                                    topicCount: topics.length,
                                    consumerGroupCount: groups.groups.length,
                                    brokerCount: cluster.brokers.length,
                                    clusterId: cluster.clusterId,
                                },
                            };

                            if (ws.readyState === WebSocket.OPEN) {
                                ws.send(JSON.stringify(metrics));
                            }
                        } catch (error: any) {
                            if (ws.readyState === WebSocket.OPEN) {
                                ws.send(JSON.stringify({
                                    type: 'error',
                                    error: error.message,
                                }));
                            }
                        }
                    }, 3000);

                    activeConnections.set(ws, interval);
                } else if (message.type === 'unsubscribe') {
                    const interval = activeConnections.get(ws);
                    if (interval) {
                        clearInterval(interval);
                        activeConnections.delete(ws);
                    }
                }
            } catch (error: any) {
                console.error('WebSocket message error:', error);
                ws.send(JSON.stringify({
                    type: 'error',
                    error: error.message,
                }));
            }
        });

        ws.on('close', () => {
            console.log('WebSocket client disconnected');
            const interval = activeConnections.get(ws);
            if (interval) {
                clearInterval(interval);
                activeConnections.delete(ws);
            }
        });

        ws.on('error', (error) => {
            console.error('WebSocket error:', error);
        });
    });

    console.log('✅ WebSocket metrics server ready');
}
