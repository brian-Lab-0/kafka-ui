import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { XIcon, PlugIcon } from '../../components/Icons';
import './ClusterConfig.css';

interface ClusterConfig {
    id: string;
    name: string;
    brokers: string;
    clientId?: string;
    sasl?: {
        mechanism: string;
        username: string;
        password: string;
    };
    ssl?: {
        enabled: boolean;
    };
}

const DEFAULT_CLUSTERS: ClusterConfig[] = [
    {
        id: 'default',
        name: 'Local Kafka (localhost:9092)',
        brokers: 'localhost:9092',
        clientId: 'kafka-ui',
    },
];

export default function ClusterConfig() {
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingCluster, setEditingCluster] = useState<ClusterConfig | null>(null);
    const [testResult, setTestResult] = useState<{
        testing: boolean;
        success: boolean | null;
        message: string;
        details?: any;
    }>({
        testing: false,
        success: null,
        message: '',
    });
    const [formData, setFormData] = useState<ClusterConfig>({
        id: '',
        name: '',
        brokers: '',
        clientId: 'kafka-ui',
    });

    // Load clusters from localStorage
    const { data: clusters = DEFAULT_CLUSTERS } = useQuery({
        queryKey: ['cluster-configs'],
        queryFn: () => {
            const stored = localStorage.getItem('kafka-clusters');
            if (stored) {
                return JSON.parse(stored) as ClusterConfig[];
            }
            return DEFAULT_CLUSTERS;
        },
    });

    const queryClient = useQueryClient();

    const saveClusterMutation = useMutation({
        mutationFn: async (cluster: ClusterConfig) => {
            // Save to localStorage (frontend)
            const allClusters = clusters.filter(c => c.id !== cluster.id);
            allClusters.push(cluster);
            localStorage.setItem('kafka-clusters', JSON.stringify(allClusters));

            // Also save to backend so it can connect
            try {
                await fetch('http://localhost:3001/api/cluster-configs', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(cluster),
                });
            } catch (error) {
                console.error('Failed to save cluster to backend:', error);
            }

            return allClusters;
        },
        onSuccess: (data) => {
            queryClient.setQueryData(['cluster-configs'], data);
            setShowAddModal(false);
            setEditingCluster(null);
            resetForm();
        },
    });

    const deleteClusterMutation = useMutation({
        mutationFn: async (clusterId: string) => {
            const allClusters = clusters.filter(c => c.id !== clusterId);
            localStorage.setItem('kafka-clusters', JSON.stringify(allClusters));
            return allClusters;
        },
        onSuccess: (data) => {
            queryClient.setQueryData(['cluster-configs'], data);
        },
    });

    const resetForm = () => {
        setFormData({
            id: '',
            name: '',
            brokers: '',
            clientId: 'kafka-ui',
        });
        setTestResult({
            testing: false,
            success: null,
            message: '',
        });
    };

    const handleTestConnection = async () => {
        if (!formData.brokers) {
            setTestResult({
                testing: false,
                success: false,
                message: 'Please enter bootstrap servers first',
            });
            return;
        }

        setTestResult({
            testing: true,
            success: null,
            message: 'Testing connection...',
        });

        try {
            const response = await fetch('http://localhost:3001/api/test-connection/test', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    brokers: formData.brokers,
                    clientId: formData.clientId,
                    sasl: formData.sasl,
                    ssl: formData.ssl,
                }),
            });

            const result = await response.json();

            if (result.success) {
                setTestResult({
                    testing: false,
                    success: true,
                    message: `✅ ${result.message}`,
                    details: result.details,
                });
            } else {
                setTestResult({
                    testing: false,
                    success: false,
                    message: `❌ ${result.error}`,
                    details: result.originalError,
                });
            }
        } catch (error: any) {
            setTestResult({
                testing: false,
                success: false,
                message: `❌ Failed to test connection: ${error.message}`,
            });
        }
    };

    const handleSave = () => {
        const cluster: ClusterConfig = {
            ...formData,
            id: formData.id || `cluster-${Date.now()}`,
        };
        saveClusterMutation.mutate(cluster);
    };

    const handleEdit = (cluster: ClusterConfig) => {
        setFormData(cluster);
        setEditingCluster(cluster);
        setShowAddModal(true);
    };

    const handleDelete = (clusterId: string) => {
        if (confirm('Are you sure you want to delete this cluster configuration?')) {
            deleteClusterMutation.mutate(clusterId);
        }
    };

    return (
        <div className="cluster-config">
            <div className="page-header">
                <div>
                    <h1>Cluster Configuration</h1>
                    <p className="text-secondary">
                        Manage your Kafka cluster connections
                    </p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={() => {
                        resetForm();
                        setShowAddModal(true);
                    }}
                >
                    + Add Cluster
                </button>
            </div>

            <div className="clusters-grid">
                {clusters.map((cluster) => (
                    <div key={cluster.id} className="card cluster-card">
                        <div className="cluster-header">
                            <div>
                                <h3>{cluster.name}</h3>
                                <code className="text-sm">{cluster.brokers}</code>
                            </div>
                            {cluster.id !== 'default' && (
                                <div className="cluster-badge">Custom</div>
                            )}
                        </div>

                        <div className="cluster-details">
                            <div className="detail-item">
                                <span className="label">Client ID</span>
                                <span className="value">{cluster.clientId || 'kafka-ui'}</span>
                            </div>

                            {cluster.sasl && (
                                <div className="detail-item">
                                    <span className="label">Authentication</span>
                                    <span className="badge badge-primary">
                                        SASL/{cluster.sasl.mechanism}
                                    </span>
                                </div>
                            )}

                            {cluster.ssl?.enabled && (
                                <div className="detail-item">
                                    <span className="label">Security</span>
                                    <span className="badge badge-success">SSL Enabled</span>
                                </div>
                            )}
                        </div>

                        <div className="cluster-actions">
                            <button
                                className="btn btn-secondary btn-sm"
                                onClick={() => handleEdit(cluster)}
                            >
                                Edit
                            </button>
                            {cluster.id !== 'default' && (
                                <button
                                    className="btn btn-danger btn-sm"
                                    onClick={() => handleDelete(cluster.id)}
                                >
                                    Delete
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Add/Edit Modal */}
            {showAddModal && (
                <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
                    <div className="modal modal-large" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">
                                {editingCluster ? 'Edit Cluster' : 'Add Kafka Cluster'}
                            </h3>
                            <button
                                className="btn btn-secondary btn-sm"
                                onClick={() => setShowAddModal(false)}
                            >
                                <XIcon size={16} />
                            </button>
                        </div>

                        <div className="modal-body">
                            {/* Basic Information */}
                            <div className="config-section">
                                <h4>Basic Information</h4>

                                <div className="form-group">
                                    <label className="form-label">Cluster Name *</label>
                                    <input
                                        className="input"
                                        type="text"
                                        placeholder="Production Kafka"
                                        value={formData.name}
                                        onChange={(e) =>
                                            setFormData({ ...formData, name: e.target.value })
                                        }
                                    />
                                    <p className="form-help">A friendly name for this cluster</p>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Bootstrap Servers *</label>
                                    <input
                                        className="input"
                                        type="text"
                                        placeholder="broker1.example.com:9092,broker2.example.com:9092"
                                        value={formData.brokers}
                                        onChange={(e) =>
                                            setFormData({ ...formData, brokers: e.target.value })
                                        }
                                    />
                                    <p className="form-help">
                                        Comma-separated list of broker addresses (host:port)
                                    </p>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Client ID</label>
                                    <input
                                        className="input"
                                        type="text"
                                        placeholder="kafka-ui"
                                        value={formData.clientId}
                                        onChange={(e) =>
                                            setFormData({ ...formData, clientId: e.target.value })
                                        }
                                    />
                                    <p className="form-help">Optional client identifier</p>
                                </div>
                            </div>

                            {/* SASL Authentication */}
                            <div className="config-section">
                                <div className="section-header-row">
                                    <h4>SASL Authentication</h4>
                                    <label className="checkbox-label">
                                        <input
                                            type="checkbox"
                                            checked={!!formData.sasl}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    sasl: e.target.checked
                                                        ? { mechanism: 'PLAIN', username: '', password: '' }
                                                        : undefined,
                                                })
                                            }
                                        />
                                        <span>Enable SASL</span>
                                    </label>
                                </div>

                                {formData.sasl && (
                                    <>
                                        <div className="form-group">
                                            <label className="form-label">Mechanism</label>
                                            <select
                                                className="select"
                                                value={formData.sasl.mechanism}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        sasl: { ...formData.sasl!, mechanism: e.target.value },
                                                    })
                                                }
                                            >
                                                <option value="PLAIN">PLAIN</option>
                                                <option value="SCRAM-SHA-256">SCRAM-SHA-256</option>
                                                <option value="SCRAM-SHA-512">SCRAM-SHA-512</option>
                                            </select>
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">Username</label>
                                            <input
                                                className="input"
                                                type="text"
                                                placeholder="kafka-user"
                                                value={formData.sasl.username}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        sasl: { ...formData.sasl!, username: e.target.value },
                                                    })
                                                }
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">Password</label>
                                            <input
                                                className="input"
                                                type="password"
                                                placeholder="••••••••"
                                                value={formData.sasl.password}
                                                onChange={(e) =>
                                                    setFormData({
                                                        ...formData,
                                                        sasl: { ...formData.sasl!, password: e.target.value },
                                                    })
                                                }
                                            />
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* SSL Configuration */}
                            <div className="config-section">
                                <div className="section-header-row">
                                    <h4>SSL/TLS Configuration</h4>
                                    <label className="checkbox-label">
                                        <input
                                            type="checkbox"
                                            checked={formData.ssl?.enabled || false}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    ssl: { enabled: e.target.checked },
                                                })
                                            }
                                        />
                                        <span>Enable SSL</span>
                                    </label>
                                </div>
                            </div>

                            {/* Test Connection */}
                            <div className="config-section test-connection-section">
                                <div className="section-header-row">
                                    <h4><PlugIcon size={18} /> Test Connection</h4>
                                    <button
                                        className="btn btn-secondary btn-sm"
                                        onClick={handleTestConnection}
                                        disabled={!formData.brokers || testResult.testing}
                                    >
                                        {testResult.testing ? '⏳ Testing...' : '🔍 Test Connection'}
                                    </button>
                                </div>

                                {testResult.message && (
                                    <div className={`test-result ${testResult.success ? 'test-success' : testResult.success === false ? 'test-error' : ''}`}>
                                        <p className="test-message">{testResult.message}</p>

                                        {testResult.success && testResult.details && (
                                            <div className="test-details">
                                                <p className="text-sm text-secondary">Connection Details:</p>
                                                <ul>
                                                    <li>Brokers found: <strong>{testResult.details.brokerCount}</strong></li>
                                                    <li>Cluster ID: <code>{testResult.details.clusterId}</code></li>
                                                    {testResult.details.brokers && (
                                                        <li>
                                                            Endpoints:{' '}
                                                            {testResult.details.brokers.map((b: string, i: number) => (
                                                                <code key={i}>{b}</code>
                                                            )).reduce((prev: any, curr: any) => [prev, ', ', curr])}
                                                        </li>
                                                    )}
                                                </ul>
                                            </div>
                                        )}

                                        {testResult.success === false && testResult.details && (
                                            <details className="error-details">
                                                <summary className="text-xs">Technical Details</summary>
                                                <code className="text-xs">{testResult.details}</code>
                                            </details>
                                        )}
                                    </div>
                                )}

                                <p className="text-sm text-secondary">
                                    💡 Tip: Test your connection before saving to catch configuration errors early!
                                </p>
                            </div>

                            {/* Examples */}
                            <div className="config-section examples-section">
                                <h4>📚 Configuration Examples</h4>

                                <div className="example-card">
                                    <h5>Local Kafka</h5>
                                    <code className="example-code">localhost:9092</code>
                                </div>

                                <div className="example-card">
                                    <h5>Confluent Cloud</h5>
                                    <code className="example-code">
                                        pkc-xxxxx.us-east-1.aws.confluent.cloud:9092
                                    </code>
                                    <p className="text-xs text-secondary">
                                        Enable SASL (PLAIN) with API key and secret
                                    </p>
                                </div>

                                <div className="example-card">
                                    <h5>AWS MSK</h5>
                                    <code className="example-code">
                                        b-1.mycluster.kafka.us-east-1.amazonaws.com:9092
                                    </code>
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn btn-secondary"
                                onClick={() => setShowAddModal(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn btn-primary"
                                onClick={handleSave}
                                disabled={!formData.name || !formData.brokers}
                            >
                                {editingCluster ? 'Update Cluster' : 'Add Cluster'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
