import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useClusterStore } from '../../store/clusterStore';
import { api } from '../../api/client';

export default function TopicDetails() {
    const { topicName } = useParams();
    const { selectedClusterId } = useClusterStore();

    const { data: topic, isLoading } = useQuery({
        queryKey: ['topic', selectedClusterId, topicName],
        queryFn: () => api.getTopic(selectedClusterId, topicName!),
        enabled: !!topicName,
    });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center" style={{ minHeight: '400px' }}>
                <div className="flex items-center gap-md">
                    <div className="spinner"></div>
                    <span>Loading topic details...</span>
                </div>
            </div>
        );
    }

    if (!topic) {
        return (
            <div className="card">
                <p className="text-center text-secondary">Topic not found</p>
            </div>
        );
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>{topic.name}</h1>
                    <p className="text-secondary">Topic details and configuration</p>
                </div>
                <div className="flex gap-md">
                    <a href={`/topics/${topicName}/messages`} className="btn btn-primary">
                        Browse Messages
                    </a>
                </div>
            </div>

            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--spacing-lg)', marginBottom: 'var(--spacing-xl)' }}>
                <div className="card">
                    <h3>Partitions</h3>
                    <div className="metric-value">{topic.partitionCount}</div>
                </div>
                <div className="card">
                    <h3>Replication Factor</h3>
                    <div className="metric-value">{topic.replicationFactor}</div>
                </div>
            </div>

            <div className="card">
                <div className="card-header">
                    <h2 className="card-title">Partition Details</h2>
                </div>
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Partition</th>
                                <th>Leader</th>
                                <th>Replicas</th>
                                <th>ISR</th>
                            </tr>
                        </thead>
                        <tbody>
                            {topic.partitions?.map((partition: any) => (
                                <tr key={partition.partition}>
                                    <td><span className="font-semibold">{partition.partition}</span></td>
                                    <td>{partition.leader}</td>
                                    <td>{partition.replicas?.join(', ')}</td>
                                    <td>{partition.isr?.join(', ')}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {topic.configuration && Object.keys(topic.configuration).length > 0 && (
                <div className="card" style={{ marginTop: 'var(--spacing-xl)' }}>
                    <div className="card-header">
                        <h2 className="card-title">Configuration</h2>
                    </div>
                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Key</th>
                                    <th>Value</th>
                                </tr>
                            </thead>
                            <tbody>
                                {Object.entries(topic.configuration).map(([key, value]: any) => (
                                    <tr key={key}>
                                        <td><code>{key}</code></td>
                                        <td>{value}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
