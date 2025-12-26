import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 30000,
});

// Request interceptor
apiClient.interceptors.request.use(
    (config) => {
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor
apiClient.interceptors.response.use(
    (response) => response.data,
    (error) => {
        const message = error.response?.data?.error || error.message || 'An error occurred';
        console.error('API Error:', message);
        return Promise.reject(new Error(message));
    }
);

// API methods
export const api = {
    // Clusters
    getClusters: () => apiClient.get('/clusters'),
    getCluster: (clusterId: string) => apiClient.get(`/clusters/${clusterId}`),
    getClusterBrokers: (clusterId: string) => apiClient.get(`/clusters/${clusterId}/brokers`),
    getClusterMetrics: (clusterId: string) => apiClient.get(`/clusters/${clusterId}/metrics`),

    // Topics
    getTopics: (clusterId: string) => apiClient.get(`/clusters/${clusterId}/topics`),
    getTopic: (clusterId: string, topicName: string) =>
        apiClient.get(`/clusters/${clusterId}/topics/${topicName}`),
    createTopic: (clusterId: string, data: any) =>
        apiClient.post(`/clusters/${clusterId}/topics`, data),
    deleteTopic: (clusterId: string, topicName: string) =>
        apiClient.delete(`/clusters/${clusterId}/topics/${topicName}`),
    updateTopicPartitions: (clusterId: string, topicName: string, partitions: number) =>
        apiClient.patch(`/clusters/${clusterId}/topics/${topicName}/partitions`, { partitions }),
    updateTopicConfig: (clusterId: string, topicName: string, config: any) =>
        apiClient.patch(`/clusters/${clusterId}/topics/${topicName}/config`, { config }),

    // Messages
    getMessages: (clusterId: string, topicName: string, params?: any) =>
        apiClient.get(`/clusters/${clusterId}/topics/${topicName}/messages`, { params }),
    publishMessage: (clusterId: string, topicName: string, data: any) =>
        apiClient.post(`/clusters/${clusterId}/topics/${topicName}/messages`, data),

    // Consumer Groups
    getConsumerGroups: (clusterId: string) =>
        apiClient.get(`/clusters/${clusterId}/consumer-groups`),
    getConsumerGroup: (clusterId: string, groupId: string) =>
        apiClient.get(`/clusters/${clusterId}/consumer-groups/${groupId}`),
    deleteConsumerGroup: (clusterId: string, groupId: string) =>
        apiClient.delete(`/clusters/${clusterId}/consumer-groups/${groupId}`),
    resetConsumerGroupOffsets: (clusterId: string, groupId: string, data: any) =>
        apiClient.post(`/clusters/${clusterId}/consumer-groups/${groupId}/reset`, data),

    // Connectors
    getConnectors: (clusterId: string) =>
        apiClient.get(`/clusters/${clusterId}/connectors`),
    getConnector: (clusterId: string, connectorName: string) =>
        apiClient.get(`/clusters/${clusterId}/connectors/${connectorName}`),
    createConnector: (clusterId: string, data: any) =>
        apiClient.post(`/clusters/${clusterId}/connectors`, data),
    updateConnector: (clusterId: string, connectorName: string, config: any) =>
        apiClient.put(`/clusters/${clusterId}/connectors/${connectorName}/config`, config),
    deleteConnector: (clusterId: string, connectorName: string) =>
        apiClient.delete(`/clusters/${clusterId}/connectors/${connectorName}`),
    restartConnector: (clusterId: string, connectorName: string) =>
        apiClient.post(`/clusters/${clusterId}/connectors/${connectorName}/restart`),
    pauseConnector: (clusterId: string, connectorName: string) =>
        apiClient.post(`/clusters/${clusterId}/connectors/${connectorName}/pause`),
    resumeConnector: (clusterId: string, connectorName: string) =>
        apiClient.post(`/clusters/${clusterId}/connectors/${connectorName}/resume`),

    // Schemas
    getSchemas: (clusterId: string) =>
        apiClient.get(`/clusters/${clusterId}/schemas`),
    getSchema: (clusterId: string, subject: string) =>
        apiClient.get(`/clusters/${clusterId}/schemas/${subject}`),
    createSchema: (clusterId: string, data: any) =>
        apiClient.post(`/clusters/${clusterId}/schemas`, data),
    deleteSchema: (clusterId: string, subject: string) =>
        apiClient.delete(`/clusters/${clusterId}/schemas/${subject}`),
};
