import { useQuery } from '@tanstack/react-query';
import { useClusterStore } from '../store/clusterStore';
import { api } from '../api/client';
import { BarChartIcon, PackageIcon, UsersIcon, AlertTriangleIcon } from '../components/Icons';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './Analytics.css';

export default function Analytics() {
    const { selectedClusterId } = useClusterStore();

    const { data: topics } = useQuery({
        queryKey: ['topics', selectedClusterId],
        queryFn: () => api.getTopics(selectedClusterId),
    });

    const { data: consumerGroups } = useQuery({
        queryKey: ['consumer-groups', selectedClusterId],
        queryFn: () => api.getConsumerGroups(selectedClusterId),
    });

    // Prepare data for charts
    const topPartitionData = topics?.slice(0, 5).map((topic: any) => ({
        name: topic.name,
        partitions: topic.partitions,
        replicas: topic.replicas,
    })) || [];

    const consumerLagData = consumerGroups?.slice(0, 10).map((group: any) => ({
        name: group.groupId.substring(0, 15) + '...',
        lag: group.lag || 0,
    })) || [];

    const topicTypeData = [
        { name: 'User Topics', value: topics?.filter((t: any) => !t.internal).length || 0 },
        { name: 'Internal Topics', value: topics?.filter((t: any) => t.internal).length || 0 },
    ];

    const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f43f5e', '#f97316'];

    return (
        <div className="analytics">
            <div className="page-header">
                <div>
                    <h1>Data Analytics</h1>
                    <p className="text-secondary">
                        Visual insights into your Kafka cluster metrics and performance
                    </p>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="analytics-summary">
                <div className="summary-card card">
                    <div className="summary-icon"><BarChartIcon size={48} /></div>
                    <div className="summary-content">
                        <div className="summary-label">Total Topics</div>
                        <div className="summary-value">{topics?.length || 0}</div>
                    </div>
                </div>

                <div className="summary-card card">
                    <div className="summary-icon"><PackageIcon size={48} /></div>
                    <div className="summary-content">
                        <div className="summary-label">Total Partitions</div>
                        <div className="summary-value">
                            {topics?.reduce((acc: number, t: any) => acc + t.partitions, 0) || 0}
                        </div>
                    </div>
                </div>

                <div className="summary-card card">
                    <div className="summary-icon"><UsersIcon size={48} /></div>
                    <div className="summary-content">
                        <div className="summary-label">Consumer Groups</div>
                        <div className="summary-value">{consumerGroups?.length || 0}</div>
                    </div>
                </div>

                <div className="summary-card card">
                    <div className="summary-icon"><AlertTriangleIcon size={48} /></div>
                    <div className="summary-content">
                        <div className="summary-label">Groups with Lag</div>
                        <div className="summary-value">
                            {consumerGroups?.filter((g: any) => g.lag > 0).length || 0}
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts Grid */}
            <div className="charts-grid">
                {/* Topic Partitions Chart */}
                <div className="card chart-card">
                    <h3>Top Topics by Partitions</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={topPartitionData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis dataKey="name" stroke="#9ca3af" />
                            <YAxis stroke="#9ca3af" />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#1f2937',
                                    border: '1px solid #374151',
                                    borderRadius: '8px',
                                }}
                            />
                            <Legend />
                            <Bar dataKey="partitions" fill="#6366f1" />
                            <Bar dataKey="replicas" fill="#a855f7" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Topic Type Distribution */}
                <div className="card chart-card">
                    <h3>Topic Type Distribution</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={topicTypeData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={(entry) => `${entry.name}: ${entry.value}`}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {topicTypeData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#1f2937',
                                    border: '1px solid #374151',
                                    borderRadius: '8px',
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Consumer Lag Chart */}
                <div className="card chart-card chart-card-wide">
                    <h3>Consumer Group Lag Analysis</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={consumerLagData} layout="horizontal">
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis type="number" stroke="#9ca3af" />
                            <YAxis dataKey="name" type="category" width={150} stroke="#9ca3af" />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#1f2937',
                                    border: '1px solid #374151',
                                    borderRadius: '8px',
                                }}
                            />
                            <Bar dataKey="lag" fill="#f43f5e" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Data Table */}
            <div className="card" style={{ marginTop: 'var(--spacing-xl)' }}>
                <h3>Topic Overview</h3>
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
                            {topics?.map((topic: any) => (
                                <tr key={topic.name}>
                                    <td>
                                        <code>{topic.name}</code>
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
                                        No topics available for analysis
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
