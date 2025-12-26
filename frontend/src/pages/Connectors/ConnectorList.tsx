import { useQuery } from '@tanstack/react-query';
import { useClusterStore } from '../../store/clusterStore';
import { api } from '../../api/client';

export default function ConnectorList() {
    const { selectedClusterId } = useClusterStore();

    const { data: connectors, isLoading, error } = useQuery({
        queryKey: ['connectors', selectedClusterId],
        queryFn: () => api.getConnectors(selectedClusterId),
        retry: false,
    });

    if (error) {
        return (
            <div>
                <div className="page-header">
                    <div>
                        <h1>Connectors</h1>
                        <p className="text-secondary">Manage Kafka Connect connectors</p>
                    </div>
                </div>

                <div className="card">
                    <div style={{ textAlign: 'center', padding: 'var(--spacing-2xl)' }}>
                        <div style={{ fontSize: '3rem', marginBottom: 'var(--spacing-md)' }}>🔌</div>
                        <h3>Kafka Connect Not Available</h3>
                        <p className="text-secondary">
                            Unable to connect to Kafka Connect. Please ensure it's running and configured properly.
                        </p>
                        <code style={{ display: 'block', marginTop: 'var(--spacing-md)', padding: 'var(--spacing-md)', background: 'var(--color-bg-tertiary)', borderRadius: 'var(--radius-sm)' }}>
                            {(error as any)?.message || 'Connection refused'}
                        </code>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Connectors</h1>
                    <p className="text-secondary">Manage Kafka Connect connectors</p>
                </div>
                <button className="btn btn-primary">
                    + Create Connector
                </button>
            </div>

            {isLoading ? (
                <div className="card">
                    <div className="flex items-center justify-center" style={{ padding: 'var(--spacing-2xl)' }}>
                        <div className="flex items-center gap-md">
                            <div className="spinner"></div>
                            <span>Loading connectors...</span>
                        </div>
                    </div>
                </div>
            ) : connectors?.length ? (
                <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 'var(--spacing-lg)' }}>
                    {connectors.map((connector: any) => (
                        <div key={connector.name} className="card">
                            <div className="flex items-start justify-between" style={{ marginBottom: 'var(--spacing-md)' }}>
                                <div>
                                    <h3 style={{ margin: 0, marginBottom: 'var(--spacing-sm)' }}>{connector.name}</h3>
                                    <span className={`badge ${connector.connector?.state === 'RUNNING' ? 'badge-success' :
                                            connector.connector?.state === 'FAILED' ? 'badge-error' :
                                                'badge-warning'
                                        }`}>
                                        {connector.connector?.state || 'UNKNOWN'}
                                    </span>
                                </div>
                            </div>

                            <div style={{ marginBottom: 'var(--spacing-md)' }}>
                                <div className="text-sm text-secondary">Type</div>
                                <div className="text-sm font-medium">
                                    {connector.type || 'N/A'}
                                </div>
                            </div>

                            <div style={{ marginBottom: 'var(--spacing-md)' }}>
                                <div className="text-sm text-secondary">Tasks</div>
                                <div className="flex gap-xs" style={{ marginTop: 'var(--spacing-xs)' }}>
                                    {connector.tasks?.map((task: any, idx: number) => (
                                        <span
                                            key={idx}
                                            className={`badge ${task.state === 'RUNNING' ? 'badge-success' :
                                                    task.state === 'FAILED' ? 'badge-error' :
                                                        'badge-secondary'
                                                }`}
                                        >
                                            {idx}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="flex gap-sm" style={{ marginTop: 'auto' }}>
                                <button className="btn btn-secondary btn-sm flex-1">
                                    View Details
                                </button>
                                <button className="btn btn-secondary btn-sm">
                                    Restart
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="card">
                    <div style={{ textAlign: 'center', padding: 'var(--spacing-2xl)' }}>
                        <div style={{ fontSize: '3rem', marginBottom: 'var(--spacing-md)' }}>🔌</div>
                        <h3>No Connectors Found</h3>
                        <p className="text-secondary">
                            Create your first connector to start moving data
                        </p>
                        <button className="btn btn-primary" style={{ marginTop: 'var(--spacing-lg)' }}>
                            + Create Connector
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
