import { create } from 'zustand';

interface ClusterStore {
    selectedClusterId: string;
    setSelectedClusterId: (clusterId: string) => void;
    getClusters: () => any[];
}

export const useClusterStore = create<ClusterStore>((set, get) => ({
    selectedClusterId: 'default',
    setSelectedClusterId: (clusterId: string) => set({ selectedClusterId: clusterId }),
    getClusters: () => {
        const stored = localStorage.getItem('kafka-clusters');
        if (stored) {
            return JSON.parse(stored);
        }
        return [{
            id: 'default',
            name: 'Local Kafka (localhost:9092)',
            brokers: 'localhost:9092',
        }];
    },
}));
