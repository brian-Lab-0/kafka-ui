import { useState, useEffect } from 'react';
import { useWebSocket } from './useWebSocket';

interface MetricsData {
    topicCount: number;
    consumerGroupCount: number;
    brokerCount: number;
    clusterId: string;
}

export function useKafkaMetrics(clusterId: string) {
    const [metrics, setMetrics] = useState<MetricsData | null>(null);
    const [error, setError] = useState<string | null>(null);

    const { isConnected, send } = useWebSocket({
        onMessage: (data) => {
            if (data.type === 'metrics') {
                setMetrics(data.data);
                setError(null);
            } else if (data.type === 'error') {
                setError(data.error);
            }
        },
        onError: () => {
            setError('WebSocket connection error');
        },
    });

    useEffect(() => {
        if (isConnected) {
            // Subscribe to metrics
            send({ type: 'subscribe', clusterId });
        }

        return () => {
            if (isConnected) {
                send({ type: 'unsubscribe' });
            }
        };
    }, [isConnected, clusterId]);

    return { metrics, error, isConnected };
}
