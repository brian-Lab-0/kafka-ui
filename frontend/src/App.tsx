import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard';
import TopicList from './pages/Topics/TopicList';
import TopicDetails from './pages/Topics/TopicDetails';
import MessageBrowser from './pages/Messages/MessageBrowser';
import ConsumerGroups from './pages/Consumers/ConsumerGroups';
import ConnectorList from './pages/Connectors/ConnectorList';
import ConnectionStatus from './pages/Config/ConnectionStatus';
import ClusterConfig from './pages/Config/ClusterConfig';
import Analytics from './pages/Analytics';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="topics" element={<TopicList />} />
          <Route path="topics/:topicName" element={<TopicDetails />} />
          <Route path="topics/:topicName/messages" element={<MessageBrowser />} />
          <Route path="consumers" element={<ConsumerGroups />} />
          <Route path="connectors" element={<ConnectorList />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="connection" element={<ConnectionStatus />} />
          <Route path="config" element={<ClusterConfig />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
