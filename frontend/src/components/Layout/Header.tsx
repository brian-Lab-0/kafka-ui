import { useClusterStore } from '../../store/clusterStore';
import './Header.css';

export default function Header() {
    const { selectedClusterId, setSelectedClusterId, getClusters } = useClusterStore();
    const clusters = getClusters();

    return (
        <header className="header">
            <div className="header-left">
                <select
                    className="cluster-selector"
                    value={selectedClusterId}
                    onChange={(e) => setSelectedClusterId(e.target.value)}
                >
                    {clusters.map((cluster: any) => (
                        <option key={cluster.id} value={cluster.id}>
                            {cluster.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="header-right">
                <div className="header-info">
                    <span className="text-sm text-secondary">Cluster:</span>
                    <span className="text-sm font-medium">{selectedClusterId}</span>
                </div>
            </div>
        </header>
    );
}
