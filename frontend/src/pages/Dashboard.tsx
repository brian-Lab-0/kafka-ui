import { useQuery } from '@tanstack/react-query';
import { useClusterStore } from '../store/clusterStore';
import { api } from '../api/client';
import { useKafkaMetrics } from '../hooks/useKafkaMetrics';
import { ServerIcon, FileTextIcon, UsersIcon, ZapIcon } from '../components/Icons';
import './Dashboard.css';

export default function Dashboard() {
    const { selectedClusterId } = useClusterStore();

    const { data: cluster } = useQuery({
        queryKey: ['cluster', selectedClusterId],
        queryFn: () => api.getCluster(selectedClusterId),
    });

    const { data: brokers } = useQuery({
        queryKey: ['brokers', selectedClusterId],
        queryFn: () => api.getClusterBrokers(selectedClusterId),
    });

    const { data: topics } = useQuery({
        queryKey: ['topics', selectedClusterId],
        queryFn: () => api.getTopics(selectedClusterId),
    });

    const { data: consumerGroups } = useQuery({
        queryKey: ['consumer-groups', selectedClusterId],
        queryFn: () => api.getConsumerGroups(selectedClusterId),
    });

    const { metrics, isConnected } = useKafkaMetrics(selectedClusterId);

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <h1>Dashboard</h1>
                <p className="text-secondary">
                    Monitor your Kafka cluster health and metrics
                </p>
            </div>

            {/* Real-time Metrics Cards */}
            <div className="metrics-grid">
                <div className="metric-card card">
                    <div className="metric-icon"><ServerIcon size={32} /></div>
                    <div className="metric-content">
                        <div className="metric-label">Brokers</div>
                        <div className="metric-value">
                            {brokers?.length || metrics?.brokerCount || 0}
                        </div>
                        <div className="metric-status">
                            <span className="badge badge-success">Online</span>
                        </div>
                    </div>
                </div>

                <div className="metric-card card">
                    <div className="metric-icon"><FileTextIcon size={32} /></div>
                    <div className="metric-content">
                        <div className="metric-label">Topics</div>
                        <div className="metric-value">
                            {topics?.length || metrics?.topicCount || 0}
                        </div>
                        <div className="metric-status text-secondary">
                            {topics?.filter((t: any) => !t.internal).length || 0} user topics
                        </div>
                    </div>
                </div>

                <div className="metric-card card">
                    <div className="metric-icon"><UsersIcon size={32} /></div>
                    <div className="metric-content">
                        <div className="metric-label">Consumer Groups</div>
                        <div className="metric-value">
                            {consumerGroups?.length || metrics?.consumerGroupCount || 0}
                        </div>
                        <div className="metric-status">
                            <span className={isConnected ? 'badge badge-success' : 'badge badge-secondary'}>
                                {isConnected ? 'Live' : 'Disconnected'}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="metric-card card">
                    <div className="metric-icon"><ZapIcon size={32} /></div>
                    <div className="metric-content">
                        <div className="metric-label">Cluster Status</div>
                        <div className="metric-value text-lg">
                            {cluster?.clusterId || 'N/A'}
                        </div>
                        <div className="metric-status">
                            <span className="badge badge-primary">Healthy</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Brokers Table */}
            <div className="section">
                <div className="section-header">
                    <h2>Brokers</h2>
                    <button className="btn btn-secondary btn-sm">
                        View Details
                    </button>
                </div>

                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Broker ID</th>
                                <th>Host</th>
                                <th>Port</th>
                                <th>Rack</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {brokers?.length ? (
                                brokers.map((broker: any) => (
                                    <tr key={broker.id}>
                                        <td>
                                            <span className="font-semibold">{broker.id}</span>
                                        </td>
                                        <td>{broker.host}</td>
                                        <td>{broker.port}</td>
                                        <td>{broker.rack || '-'}</td>
                                        <td>
                                            <span className="badge badge-success">Online</span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="text-center text-secondary">
                                        {brokers === undefined ? (
                                            <div className="flex items-center justify-center gap-sm">
                                                <div className="spinner"></div>
                                                <span>Loading brokers...</span>
                                            </div>
                                        ) : (
                                            'No brokers found'
                                        )}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Recent Topics */}
            <div className="section">
                <div className="section-header">
                    <h2>Topics Overview</h2>
                    <a href="/topics" className="btn btn-primary btn-sm">
                        View All Topics
                    </a>
                </div>

                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Topic Name</th>
                                <th>Partitions</th>
                                <th>Replication Factor</th>
                                <th>Type</th>
                            </tr>
                        </thead>
                        <tbody>
                            {topics?.slice(0, 5).map((topic: any) => (
                                <tr key={topic.name}>
                                    <td>
                                        <a href={`/topics/${topic.name}`} className="font-semibold">
                                            {topic.name}
                                        </a>
                                    </td>
                                    <td>{topic.partitions}</td>
                                    <td>{topic.replicas}</td>
                                    <td>
                                        {topic.internal ? (
                                            <span className="badge badge-secondary">Internal</span>
                                        ) : (
                                            <span className="badge badge-primary">User</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {!topics?.length && (
                                <tr>
                                    <td colSpan={4} className="text-center text-secondary">
                                        {topics === undefined ? (
                                            <div className="flex items-center justify-center gap-sm">
                                                <div className="spinner"></div>
                                                <span>Loading topics...</span>
                                            </div>
                                        ) : (
                                            'No topics found'
                                        )}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
