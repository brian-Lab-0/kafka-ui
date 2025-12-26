import { NavLink } from 'react-router-dom';
import { ZapIcon, BarChartIcon, FileTextIcon, UsersIcon, PlugIcon, SettingsIcon, ActivityIcon, LinkIcon, TrendingUpIcon } from '../Icons';
import './Sidebar.css';

export default function Sidebar() {
    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <h1 className="sidebar-logo">
                    <span className="logo-icon"><ZapIcon size={24} /></span>
                    <span>Kafka UI</span>
                </h1>
            </div>

            <nav className="sidebar-nav">
                <NavLink to="/dashboard" className="nav-item">
                    <span className="nav-icon"><BarChartIcon size={20} /></span>
                    <span>Dashboard</span>
                </NavLink>

                <NavLink to="/topics" className="nav-item">
                    <span className="nav-icon"><FileTextIcon size={20} /></span>
                    <span>Topics</span>
                </NavLink>

                <NavLink to="/consumers" className="nav-item">
                    <span className="nav-icon"><UsersIcon size={20} /></span>
                    <span>Consumer Groups</span>
                </NavLink>

                <NavLink to="/connectors" className="nav-item">
                    <span className="nav-icon"><PlugIcon size={20} /></span>
                    <span>Connectors</span>
                </NavLink>

                <div className="nav-divider"></div>

                <div className="nav-section-title">Analytics</div>

                <NavLink to="/analytics" className="nav-item">
                    <span className="nav-icon"><TrendingUpIcon size={20} /></span>
                    <span>Data Analytics</span>
                </NavLink>

                <div className="nav-divider"></div>

                <div className="nav-section-title">Configuration</div>

                <NavLink to="/connection" className="nav-item">
                    <span className="nav-icon"><LinkIcon size={20} /></span>
                    <span>Connection Status</span>
                </NavLink>

                <NavLink to="/config" className="nav-item">
                    <span className="nav-icon"><SettingsIcon size={20} /></span>
                    <span>Manage Clusters</span>
                </NavLink>
            </nav>

            <div className="sidebar-footer">
                <div className="status-indicator">
                    <span className="status-dot status-online"></span>
                    <span className="text-sm text-secondary">Connected</span>
                </div>
            </div>
        </aside>
    );
}
