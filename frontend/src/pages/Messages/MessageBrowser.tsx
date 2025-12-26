import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useClusterStore } from '../../store/clusterStore';
import { api } from '../../api/client';

export default function MessageBrowser() {
    const { topicName } = useParams();
    const { selectedClusterId } = useClusterStore();
    const queryClient = useQueryClient();
    const [showPublishModal, setShowPublishModal] = useState(false);
    const [newMessage, setNewMessage] = useState({ key: '', value: '' });

    const { data: messagesData, isLoading } = useQuery({
        queryKey: ['messages', selectedClusterId, topicName],
        queryFn: () => api.getMessages(selectedClusterId, topicName!, { limit: 50 }),
        enabled: !!topicName,
    });

    const publishMutation = useMutation({
        mutationFn: (data: any) => api.publishMessage(selectedClusterId, topicName!, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['messages', selectedClusterId, topicName] });
            setShowPublishModal(false);
            setNewMessage({ key: '', value: '' });
        },
    });

    const handlePublish = () => {
        publishMutation.mutate(newMessage);
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Messages - {topicName}</h1>
                    <p className="text-secondary">Browse and publish messages</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowPublishModal(true)}>
                    + Publish Message
                </button>
            </div>

            <div className="card">
                <div className="card-header">
                    <h2 className="card-title">
                        Messages ({messagesData?.count || 0})
                    </h2>
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center" style={{ padding: 'var(--spacing-2xl)' }}>
                        <div className="flex items-center gap-md">
                            <div className="spinner"></div>
                            <span>Loading messages...</span>
                        </div>
                    </div>
                ) : messagesData?.messages?.length ? (
                    <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
                        {messagesData.messages.map((message: any, idx: number) => (
                            <div
                                key={idx}
                                style={{
                                    padding: 'var(--spacing-md)',
                                    borderBottom: '1px solid var(--color-border)',
                                }}
                            >
                                <div className="flex items-center justify-between" style={{ marginBottom: 'var(--spacing-sm)' }}>
                                    <div className="flex items-center gap-md">
                                        <span className="badge badge-secondary">
                                            Partition: {message.partition}
                                        </span>
                                        <span className="badge badge-secondary">
                                            Offset: {message.offset}
                                        </span>
                                    </div>
                                    <span className="text-sm text-muted">
                                        {new Date(parseInt(message.timestamp)).toLocaleString()}
                                    </span>
                                </div>

                                {message.key && (
                                    <div style={{ marginBottom: 'var(--spacing-sm)' }}>
                                        <span className="text-sm font-semibold text-secondary">Key: </span>
                                        <code style={{ fontSize: 'var(--text-sm)' }}>{message.key}</code>
                                    </div>
                                )}

                                <div>
                                    <span className="text-sm font-semibold text-secondary">Value: </span>
                                    <pre style={{
                                        background: 'var(--color-bg-tertiary)',
                                        padding: 'var(--spacing-sm)',
                                        borderRadius: 'var(--radius-sm)',
                                        fontSize: 'var(--text-sm)',
                                        overflow: 'auto',
                                        margin: '0',
                                        marginTop: 'var(--spacing-xs)',
                                    }}>
                                        {message.value}
                                    </pre>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center text-secondary" style={{ padding: 'var(--spacing-2xl)' }}>
                        No messages found
                    </div>
                )}
            </div>

            {/* Publish Message Modal */}
            {showPublishModal && (
                <div className="modal-overlay" onClick={() => setShowPublishModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">Publish Message</h3>
                            <button className="btn btn-secondary btn-sm" onClick={() => setShowPublishModal(false)}>
                                ✕
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label className="form-label">Key (optional)</label>
                                <input
                                    className="input"
                                    type="text"
                                    placeholder="message-key"
                                    value={newMessage.key}
                                    onChange={(e) => setNewMessage({ ...newMessage, key: e.target.value })}
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Value</label>
                                <textarea
                                    className="textarea"
                                    placeholder='{"example": "message"}'
                                    value={newMessage.value}
                                    onChange={(e) => setNewMessage({ ...newMessage, value: e.target.value })}
                                    rows={8}
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowPublishModal(false)}>
                                Cancel
                            </button>
                            <button
                                className="btn btn-primary"
                                onClick={handlePublish}
                                disabled={!newMessage.value || publishMutation.isPending}
                            >
                                {publishMutation.isPending ? 'Publishing...' : 'Publish'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
