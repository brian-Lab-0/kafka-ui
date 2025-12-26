import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useClusterStore } from '../../store/clusterStore';
import { api } from '../../api/client';
import { XIcon } from '../../components/Icons';
import './TopicList.css';

export default function TopicList() {
    const { selectedClusterId } = useClusterStore();
    const queryClient = useQueryClient();
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newTopic, setNewTopic] = useState({
        name: '',
        partitions: 1,
        replicationFactor: 1,
    });

    const { data: topics, isLoading } = useQuery({
        queryKey: ['topics', selectedClusterId],
        queryFn: () => api.getTopics(selectedClusterId),
    });

    const createMutation = useMutation({
        mutationFn: (data: any) => api.createTopic(selectedClusterId, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['topics', selectedClusterId] });
            setShowCreateModal(false);
            setNewTopic({ name: '', partitions: 1, replicationFactor: 1 });
        },
    });

    const handleCreate = () => {
        createMutation.mutate(newTopic);
    };

    return (
        <div className="topic-list">
            <div className="page-header">
                <div>
                    <h1>Topics</h1>
                    <p className="text-secondary">Manage Kafka topics and configurations</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
                    + Create Topic
                </button>
            </div>

            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Topic Name</th>
                            <th>Partitions</th>
                            <th>Replication Factor</th>
                            <th>Type</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr>
                                <td colSpan={5} className="text-center">
                                    <div className="flex items-center justify-center gap-sm">
                                        <div className="spinner"></div>
                                        <span>Loading topics...</span>
                                    </div>
                                </td>
                            </tr>
                        ) : topics?.length ? (
                            topics.map((topic: any) => (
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
                                    <td>
                                        <div className="flex gap-sm">
                                            <a href={`/topics/${topic.name}`} className="btn btn-secondary btn-sm">
                                                View
                                            </a>
                                            <a href={`/topics/${topic.name}/messages`} className="btn btn-secondary btn-sm">
                                                Browse
                                            </a>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={5} className="text-center text-secondary">
                                    No topics found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Create Topic Modal */}
            {showCreateModal && (
                <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">Create New Topic</h3>
                            <button className="btn btn-secondary btn-sm" onClick={() => setShowCreateModal(false)}>
                                <XIcon size={16} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label className="form-label">Topic Name</label>
                                <input
                                    className="input"
                                    type="text"
                                    placeholder="my-topic"
                                    value={newTopic.name}
                                    onChange={(e) => setNewTopic({ ...newTopic, name: e.target.value })}
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Partitions</label>
                                <input
                                    className="input"
                                    type="number"
                                    min="1"
                                    value={newTopic.partitions}
                                    onChange={(e) => setNewTopic({ ...newTopic, partitions: parseInt(e.target.value) })}
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Replication Factor</label>
                                <input
                                    className="input"
                                    type="number"
                                    min="1"
                                    value={newTopic.replicationFactor}
                                    onChange={(e) => setNewTopic({ ...newTopic, replicationFactor: parseInt(e.target.value) })}
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>
                                Cancel
                            </button>
                            <button
                                className="btn btn-primary"
                                onClick={handleCreate}
                                disabled={!newTopic.name || createMutation.isPending}
                            >
                                {createMutation.isPending ? 'Creating...' : 'Create Topic'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
