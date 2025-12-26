# 🚀 Modern Kafka UI

<div align="center">

![Kafka UI](https://img.shields.io/badge/Kafka-UI-blue?style=for-the-badge&logo=apache-kafka)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**A beautiful, modern web interface for managing Apache Kafka clusters**

[Features](#-features) • [Quick Start](#-quick-start) • [Documentation](#-documentation) • [Screenshots](#-screenshots) • [Contributing](#-contributing)

</div>

---

## ✨ Features

### 🎯 Core Functionality
- **📊 Real-time Dashboard** - Monitor cluster health, brokers, topics, and consumer lag
- **📝 Topic Management** - Create, delete, configure topics with full partition control
- **💬 Message Browser** - Browse, search, and publish messages with ease
- **👥 Consumer Group Monitoring** - Track lag, offsets, and reset consumer positions
- **🔌 Kafka Connect Integration** - Manage connectors and tasks
- **📋 Schema Registry Support** - View and manage Avro/JSON schemas

### 🌟 Multi-Cluster Support
- **Switch between multiple Kafka clusters** (local, staging, production)
- **Cloud-ready**: Works with Confluent Cloud, AWS MSK, Azure Event Hubs
- **SASL/SSL authentication** support
- **Save cluster configurations** in browser (localStorage)

### 🔧 Developer Experience
- **Connection Diagnostics** - Step-by-step troubleshooting tools
- **Health Checks** - Real-time connectivity monitoring
- **Error Messages** - Clear, actionable error feedback
- **Configuration Examples** - Pre-built configs for major providers

### 🎨 Modern UI
- **Dark mode** with glassmorphism effects
- **Responsive design** - Works on desktop, tablet, mobile
- **Real-time updates** via WebSocket
- **Smooth animations** and micro-interactions

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Apache Kafka cluster (local or remote)

### Installation

```bash
# Clone the repository
git clone https://github.com/brian-Lab-0/kafka-ui.git
cd kafka-ui

# Install dependencies
cd backend && npm install
cd ../frontend && npm install

# Configure Kafka connection
cp backend/.env.example backend/.env
# Edit backend/.env with your Kafka broker addresses

# Start development servers
cd ..
./start-dev.bat  # Windows
# OR
./start-dev.sh   # Linux/Mac
```

**Access the UI:** http://localhost:5173

---

## 📖 Documentation

- **[Getting Started Guide](GETTING_STARTED.md)** - Detailed setup instructions
- **[Configuration Examples](CONFIG_EXAMPLES.md)** - Confluent Cloud, AWS MSK, Azure configs
- **[Troubleshooting Guide](TROUBLESHOOTING.md)** - Connection issues and solutions
- **[Production Deployment](PRODUCTION_DEPLOY.md)** - Docker, PM2, Nginx setup
- **[VPS Setup](VPS_KAFKA_SETUP.md)** - Configure Kafka on VPS for external access

---

## 📸 Screenshots

### Dashboard
Monitor your Kafka cluster health in real-time

### Topics Management
Create and manage topics with intuitive UI

### Message Browser
Browse and publish messages effortlessly

### Multi-Cluster Support
Switch between development, staging, and production

---

## 🏗️ Architecture

```
kafka-ui/
├── backend/          # Node.js + Express API
│   ├── src/
│   │   ├── routes/   # API endpoints
│   │   ├── kafka/    # KafkaJS client management
│   │   └── websocket/# Real-time metrics
│   └── dist/         # Compiled JavaScript
│
└── frontend/         # React + TypeScript  
    ├── src/
    │   ├── pages/    # UI pages
    │   ├── components/# Reusable components
    │   ├── hooks/    # Custom React hooks
    │   └── api/      # API client
    └── dist/         # Production build
```

**Tech Stack:**
- **Backend**: Node.js, Express, KafkaJS, WebSocket
- **Frontend**: React 18, TypeScript, TanStack Query, Zustand
- **Styling**: Vanilla CSS with CSS variables
- **Build**: Vite (frontend), TypeScript compiler (backend)

---

## 🛠️ Development

### Run in Development Mode

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### Build for Production

```bash
# Build everything
./build-prod.bat  # Windows
./build-prod.sh   # Linux/Mac

# Start production server
./start-prod.bat  # Windows
NODE_ENV=production npm start  # Linux/Mac
```

**Production URL:** http://localhost:3001

---

## 🐳 Docker Deployment

```bash
# Build image
docker build -t kafka-ui .

# Run container
docker run -d \
  -p 3001:3001 \
  -e KAFKA_BROKERS=your-kafka:9092 \
  kafka-ui
```

See [PRODUCTION_DEPLOY.md](PRODUCTION_DEPLOY.md) for full Docker Compose example.

---

## 🌐 Cloud Deployments

### Confluent Cloud
```javascript
Brokers: pkc-xxxxx.region.aws.confluent.cloud:9092
SASL: PLAIN
Username: <API_KEY>
Password: <API_SECRET>
SSL: Enabled
```

### AWS MSK
```javascript
Brokers: b-1.cluster.xxxxx.kafka.region.amazonaws.com:9096
SASL: SCRAM-SHA-512
SSL: Enabled
```

### Azure Event Hubs
```javascript
Brokers: namespace.servicebus.windows.net:9093
SASL: PLAIN
Username: $ConnectionString
Password: <connection_string>
```

See [CONFIG_EXAMPLES.md](CONFIG_EXAMPLES.md) for complete setup guides.

---

## 🔒 Security

⚠️ **Important**: This application does NOT include authentication by default.

**For production use:**
- Deploy behind VPN or internal network
- Add reverse proxy with authentication (Nginx + Basic Auth)
- Use read-only Kafka credentials
- Enable HTTPS
- Restrict CORS origins

See [PRODUCTION_DEPLOY.md](PRODUCTION_DEPLOY.md) for security best practices.

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit your changes** (`git commit -m 'Add amazing feature'`)
4. **Push to the branch** (`git push origin feature/amazing-feature`)
5. **Open a Pull Request**

### Development Guidelines
- Follow existing code style
- Add comments for complex logic
- Test your changes thoroughly
- Update documentation as needed

---

## 🐛 Bug Reports

Found a bug? Please [open an issue](https://github.com/brian-Lab-0/kafka-ui/issues) with:
- Description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Screenshots (if applicable)
- Your environment (OS, Node version, Kafka version)

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 💖 Author

**Brian Langay**

- Email: brianlangay0@gmail.com
- GitHub: [@brian-Lab-0](https://github.com/brian-Lab-0)

---

## 🙏 Acknowledgments

- Built with [KafkaJS](https://kafka.js.org/)
- UI inspired by modern dashboard designs
- Thanks to the Apache Kafka community

---

## ⭐ Star History

If you find this project useful, please consider giving it a star! ⭐

---

<div align="center">

**Made with ❤️ for the Kafka community**

[Report Bug](https://github.com/brian-Lab-0/kafka-ui/issues) • [Request Feature](https://github.com/brian-Lab-0/kafka-ui/issues) • [Documentation](GETTING_STARTED.md)

</div>
