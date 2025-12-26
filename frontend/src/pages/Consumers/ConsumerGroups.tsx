import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useClusterStore } from '../../store/clusterStore';
import { api } from '../../api/client';

export default function ConsumerGroups() {
    const { selectedClusterId } = useClusterStore();
    const [selectedGroup, setSelectedGroup] = useState<string | null>(null);

    const { data: groups, isLoading } = useQuery({
        queryKey: ['consumer-groups', selectedClusterId],
        queryFn: () => api.getConsumerGroups(selectedClusterId),
    });

    const { data: groupDetails } = useQuery({
        queryKey: ['consumer-group', selectedClusterId, selectedGroup],
        queryFn: () => api.getConsumerGroup(selectedClusterId, selectedGroup!),
        enabled: !!selectedGroup,
    });

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Consumer Groups</h1>
                    <p className="text-secondary">Monitor consumer groups and lag</p>
                </div>
            </div>

            <div className="grid" style={{ gridTemplateColumns: selectedGroup ? '1fr 2fr' : '1fr', gap: 'var(--spacing-lg)' }}>
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">Groups ({groups?.length || 0})</h2>
                    </div>

                    {isLoading ? (
                        <div className="flex items-center justify-center" style={{ padding: 'var(--spacing-xl)' }}>
                            <div className="flex items-center gap-md">
                                <div className="spinner"></div>
                                <span>Loading groups...</span>
                            </div>
                        </div>
                    ) : groups?.length ? (
                        <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
                            {groups.map((group: any) => (
                                <div
                                    key={group.groupId}
                                    onClick={() => setSelectedGroup(group.groupId)}
                                    style={{
                                        padding: 'var(--spacing-md)',
                                        cursor: 'pointer',
                                        background: selectedGroup === group.groupId ? 'var(--color-bg-hover)' : 'transparent',
                                        borderBottom: '1px solid var(--color-border)',
                                        transition: 'background var(--transition-fast)',
                                    }}
                                    onMouseEnter={(e) => {
                                        if (selectedGroup !== group.groupId) {
                                            e.currentTarget.style.background = 'var(--color-bg-hover)';
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (selectedGroup !== group.groupId) {
                                            e.currentTarget.style.background = 'transparent';
                                        }
                                    }}
                                >
                                    <div className="font-semibold">{group.groupId}</div>
                                    <div className="text-sm text-secondary">{group.protocolType || 'consumer'}</div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center text-secondary" style={{ padding: 'var(--spacing-xl)' }}>
                            No consumer groups found
                        </div>
                    )}
                </div>

                {selectedGroup && groupDetails && (
                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title">{selectedGroup}</h2>
                            <span className={`badge ${groupDetails.state === 'Stable' ? 'badge-success' : 'badge-warning'}`}>
                                {groupDetails.state}
                            </span>
                        </div>

                        <div style={{ marginBottom: 'var(--spacing-lg)' }}>
                            <div className="flex items-center gap-lg" style={{ marginBottom: 'var(--spacing-md)' }}>
                                <div>
                                    <div className="text-sm text-secondary">Total Lag</div>
                                    <div className="text-xl font-bold">{groupDetails.totalLag || 0}</div>
                                </div>
                                <div>
                                    <div className="text-sm text-secondary">Members</div>
                                    <div className="text-xl font-bold">{groupDetails.members?.length || 0}</div>
                                </div>
                            </div>
                        </div>

                        {groupDetails.topics?.map((topic: any) => (
                            <div key={topic.topic} style={{ marginBottom: 'var(--spacing-lg)' }}>
                                <div className="flex items-center justify-between" style={{ marginBottom: 'var(--spacing-sm)' }}>
                                    <h3 style={{ margin: 0 }}>{topic.topic}</h3>
                                    <span className="badge badge-secondary">
                                        Lag: {topic.totalLag}
                                    </span>
                                </div>

                                <div className="table-container">
                                    <table className="table">
                                        <thead>
                                            <tr>
                                                <th>Partition</th>
                                                <th>Current Offset</th>
                                                <th>High Water Mark</th>
                                                <th>Lag</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {topic.partitions?.map((partition: any) => (
                                                <tr key={partition.partition}>
                                                    <td><span className="font-semibold">{partition.partition}</span></td>
                                                    <td>{partition.offset}</td>
                                                    <td>{partition.highWaterMark}</td>
                                                    <td>
                                                        <span className={`badge ${partition.lag > 1000 ? 'badge-error' : partition.lag > 0 ? 'badge-warning' : 'badge-success'}`}>
                                                            {partition.lag}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
