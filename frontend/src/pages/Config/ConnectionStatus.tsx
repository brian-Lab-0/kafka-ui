import { useQuery } from '@tanstack/react-query';
import { useClusterStore } from '../../store/clusterStore';
import { apiClient } from '../../api/client';
import { CheckCircleIcon, XCircleIcon, AlertTriangleIcon, RefreshIcon, RocketIcon, BookIcon } from '../../components/Icons';
import './ConnectionStatus.css';

interface ServiceHealth {
    status: string;
    url?: string;
    brokers?: string[];
    connected: boolean;
    error?: string;
    brokerCount?: number;
    connectorCount?: number;
    schemaCount?: number;
}

interface HealthData {
    cluster: string;
    overall: string;
    message: string;
    services: {
        kafka: ServiceHealth;
        kafkaConnect: ServiceHealth;
        schemaRegistry: ServiceHealth;
    };
}

export default function ConnectionStatus() {
    const { selectedClusterId } = useClusterStore();

    const { data: health, isLoading, refetch } = useQuery<HealthData>({
        queryKey: ['health', selectedClusterId],
        queryFn: () => apiClient.get(`/health/${selectedClusterId}`),
        refetchInterval: 10000, // Refresh every 10 seconds
    });

    if (isLoading) {
        return (
            <div className="connection-status">
                <div className="flex items-center justify-center" style={{ padding: 'var(--spacing-2xl)' }}>
                    <div className="spinner"></div>
                </div>
            </div>
        );
    }

    const getStatusBadge = (status: string) => {
        if (status === 'healthy') return 'badge-success';
        if (status === 'unavailable') return 'badge-secondary';
        return 'badge-error';
    };

    const getStatusIcon = (status: string) => {
        if (status === 'healthy') return <CheckCircleIcon size={20} />;
        if (status === 'unavailable') return <AlertTriangleIcon size={20} />;
        return <XCircleIcon size={20} />;
    };

    return (
        <div className="connection-status">
            <div className="page-header">
                <div>
                    <h1>Connection Status</h1>
                    <p className="text-secondary">Monitor connectivity to Kafka services</p>
                </div>
                <button className="btn btn-primary" onClick={() => refetch()}>
                    <RefreshIcon size={16} /> Refresh
                </button>
            </div>

            {/* Overall Status Card */}
            <div className={`status-card card ${health?.overall === 'healthy' ? 'status-healthy' : 'status-unhealthy'}`}>
                <div className="flex items-center gap-lg">
                    <div className="status-icon-large">
                        {health?.overall === 'healthy' ? <CheckCircleIcon size={48} /> : <XCircleIcon size={48} />}
                    </div>
                    <div>
                        <h2>Overall Status: {health?.overall?.toUpperCase()}</h2>
                        <p className="text-lg">{health?.message}</p>
                    </div>
                </div>
            </div>

            {/* Service Cards */}
            <div className="services-grid">
                {/* Kafka Broker */}
                <div className="card service-card">
                    <div className="service-header">
                        <div>
                            <h3>Kafka Broker</h3>
                            <p className="text-sm text-secondary">Core messaging service</p>
                        </div>
                        <span className={`status-icon ${health?.services.kafka.status === 'healthy' ? 'status-healthy' : 'status-unhealthy'}`}>
                            {getStatusIcon(health?.services.kafka.status || 'unhealthy')}
                        </span>
                    </div>

                    <div className="service-body">
                        <div className="service-info">
                            <div className="info-item">
                                <span className="label">Status</span>
                                <span className={`badge ${getStatusBadge(health?.services.kafka.status || 'unhealthy')}`}>
                                    {health?.services.kafka.status}
                                </span>
                            </div>

                            <div className="info-item">
                                <span className="label">Brokers</span>
                                <code className="text-sm">{health?.services.kafka.brokers?.join(', ')}</code>
                            </div>

                            {health?.services.kafka.connected && (
                                <div className="info-item">
                                    <span className="label">Broker Count</span>
                                    <span className="text-lg font-bold">{health?.services.kafka.brokerCount}</span>
                                </div>
                            )}

                            {health?.services.kafka.error && (
                                <div className="error-message">
                                    <span className="label">Error</span>
                                    <code className="text-sm">{health?.services.kafka.error}</code>
                                </div>
                            )}
                        </div>

                        {!health?.services.kafka.connected && (
                            <div className="service-action">
                                <p className="text-sm text-secondary" style={{ marginBottom: 'var(--spacing-sm)' }}>
                                    Kafka broker is not accessible. Start it using:
                                </p>
                                <code className="command-block">docker-compose up -d kafka</code>
                            </div>
                        )}
                    </div>
                </div>

                {/* Kafka Connect */}
                <div className="card service-card">
                    <div className="service-header">
                        <div>
                            <h3>Kafka Connect</h3>
                            <p className="text-sm text-secondary">Data integration (optional)</p>
                        </div>
                        <span className={`status-icon ${health?.services.kafkaConnect.status === 'healthy' ? 'status-healthy' : ''}`}>
                            {getStatusIcon(health?.services.kafkaConnect.status || 'unavailable')}
                        </span>
                    </div>

                    <div className="service-body">
                        <div className="service-info">
                            <div className="info-item">
                                <span className="label">Status</span>
                                <span className={`badge ${getStatusBadge(health?.services.kafkaConnect.status || 'unavailable')}`}>
                                    {health?.services.kafkaConnect.status}
                                </span>
                            </div>

                            <div className="info-item">
                                <span className="label">URL</span>
                                <code className="text-sm">{health?.services.kafkaConnect.url}</code>
                            </div>

                            {health?.services.kafkaConnect.connected && (
                                <div className="info-item">
                                    <span className="label">Connectors</span>
                                    <span className="text-lg font-bold">{health?.services.kafkaConnect.connectorCount}</span>
                                </div>
                            )}

                            {health?.services.kafkaConnect.error && (
                                <div className="error-message">
                                    <span className="label">Error</span>
                                    <code className="text-sm">{health?.services.kafkaConnect.error}</code>
                                </div>
                            )}
                        </div>

                        {!health?.services.kafkaConnect.connected && (
                            <div className="service-action">
                                <p className="text-sm text-secondary" style={{ marginBottom: 'var(--spacing-sm)' }}>
                                    Kafka Connect is optional. Start it using:
                                </p>
                                <code className="command-block">docker-compose up -d kafka-connect</code>
                            </div>
                        )}
                    </div>
                </div>

                {/* Schema Registry */}
                <div className="card service-card">
                    <div className="service-header">
                        <div>
                            <h3>Schema Registry</h3>
                            <p className="text-sm text-secondary">Schema management (optional)</p>
                        </div>
                        <span className={`status-icon ${health?.services.schemaRegistry.status === 'healthy' ? 'status-healthy' : ''}`}>
                            {getStatusIcon(health?.services.schemaRegistry.status || 'unavailable')}
                        </span>
                    </div>

                    <div className="service-body">
                        <div className="service-info">
                            <div className="info-item">
                                <span className="label">Status</span>
                                <span className={`badge ${getStatusBadge(health?.services.schemaRegistry.status || 'unavailable')}`}>
                                    {health?.services.schemaRegistry.status}
                                </span>
                            </div>

                            <div className="info-item">
                                <span className="label">URL</span>
                                <code className="text-sm">{health?.services.schemaRegistry.url}</code>
                            </div>

                            {health?.services.schemaRegistry.connected && (
                                <div className="info-item">
                                    <span className="label">Schemas</span>
                                    <span className="text-lg font-bold">{health?.services.schemaRegistry.schemaCount}</span>
                                </div>
                            )}

                            {health?.services.schemaRegistry.error && (
                                <div className="error-message">
                                    <span className="label">Error</span>
                                    <code className="text-sm">{health?.services.schemaRegistry.error}</code>
                                </div>
                            )}
                        </div>

                        {!health?.services.schemaRegistry.connected && (
                            <div className="service-action">
                                <p className="text-sm text-secondary" style={{ marginBottom: 'var(--spacing-sm)' }}>
                                    Schema Registry is optional. Start it using:
                                </p>
                                <code className="command-block">docker-compose up -d schema-registry</code>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Quick Setup Guide */}
            <div className="card" style={{ marginTop: 'var(--spacing-xl)' }}>
                <h3><RocketIcon size={20} /> Quick Setup with Docker</h3>
                <p className="text-secondary" style={{ marginBottom: 'var(--spacing-lg)' }}>
                    Don't have Kafka running? Use our Docker Compose setup for a complete local environment:
                </p>

                <div className="setup-steps">
                    <div className="step">
                        <span className="step-number">1</span>
                        <div>
                            <h4>Start all services</h4>
                            <code className="command-block">docker-compose up -d</code>
                        </div>
                    </div>

                    <div className="step">
                        <span className="step-number">2</span>
                        <div>
                            <h4>Wait 30 seconds for services to initialize</h4>
                            <p className="text-sm text-secondary">Give Kafka time to start up</p>
                        </div>
                    </div>

                    <div className="step">
                        <span className="step-number">3</span>
                        <div>
                            <h4>Refresh this page</h4>
                            <p className="text-sm text-secondary">All services should show as healthy</p>
                        </div>
                    </div>
                </div>

                <div style={{ marginTop: 'var(--spacing-lg)' }}>
                    <a href="https://docs.docker.com/desktop/" target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                        <BookIcon size={16} /> Install  Docker Desktop
                    </a>
                </div>
            </div>
        </div>
    );
}
