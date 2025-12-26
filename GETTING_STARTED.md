# Kafka UI - Getting Started Guide

## Installation Options

### Option 1: Docker Desktop (Recommended for Development) ✨

Docker Desktop provides the easiest way to run a complete Kafka environment locally.

#### Step 1: Install Docker Desktop
1. **Download**: Visit https://www.docker.com/products/docker-desktop
2. **Install**: Run the installer for Windows
3. **Start**: Launch Docker Desktop and wait for it to fully start (check the system tray)

#### Step 2: Start Kafka
```bash
# Navigate to the kafka-ui directory
cd c:\Users\brian\Documents\prj\kafka-ui

# Start all services (Kafka, Zookeeper, Connect, Schema Registry)
docker compose up -d

# Wait 30-60 seconds for services to initialize
```

#### Step 3: Verify Services
```bash
# Check if containers are running
docker compose ps

# You should see 4 services running:
# - kafka-ui-zookeeper
# - kafka-ui-broker  
# - kafka-ui-connect
# - kafka-ui-schema-registry
```

#### Step 4: Access the UI
Open http://localhost:5173 and navigate to "Connection Status" in the sidebar. All services should show green checkmarks!

---

### Option 2: Use Cloud Kafka (Production)

If you have Kafka running in Confluent Cloud, AWS MSK, or another cloud provider:

1. **Get Connection Details**:
   - Bootstrap servers address
   - SASL credentials (if needed)
   - SSL certificates (if needed)

2. **Update Backend Configuration** (`backend/.env`):
```env
KAFKA_BROKERS=your-kafka-server:9092
KAFKA_SASL_MECHANISM=PLAIN
KAFKA_SASL_USERNAME=your-username
KAFKA_SASL_PASSWORD=your-password
```

3. **Restart Backend**:
```bash
cd backend
npm run dev
```

---

### Option 3: Manual Kafka Installation

If you prefer to install Kafka directly on Windows:

#### Download Kafka
1. Download from: https://kafka.apache.org/downloads
2. Extract to `C:\kafka`

#### Start Zookeeper
```powershell
# In PowerShell
cd C:\kafka
.\bin\windows\zookeeper-server-start.bat .\config\zookeeper.properties
```

#### Start Kafka (in a new terminal)
```powershell
cd C:\kafka
.\bin\windows\kafka-server-start.bat .\config\server.properties
```

#### Verify
Open http://localhost:5173 and check the dashboard!

---

## Quick Test Commands

Once Kafka is running, test it with these commands:

### Create a Test Topic
```bash
# Docker:
docker exec -it kafka-ui-broker kafka-topics --create --topic test-topic --bootstrap-server localhost:9092 --partitions 3 --replication-factor 1

# Direct Kafka:
kafka-topics --create --topic test-topic --bootstrap-server localhost:9092 --partitions 3 --replication-factor 1
```

### Produce Messages
```bash
# Docker:
docker exec -it kafka-ui-broker kafka-console-producer --topic test-topic --bootstrap-server localhost:9092

# Direct Kafka:
kafka-console-producer --topic test-topic --bootstrap-server localhost:9092
```

Then type messages and press Enter. Press Ctrl+C to exit.

### Browse in the UI
1. Navigate to "Topics" in the sidebar
2. Click on "test-topic"
3. Click "Browse Messages"
4. See your messages appear!

---

## Troubleshooting

### Docker Issues
- **"Docker daemon not running"**: Start Docker Desktop
- **Port conflicts**: Check if ports 9092, 2181, 8081, 8083 are already in use
- **Services not starting**: Run `docker compose down -v` then `docker compose up -d`

### Connection Issues
- **Cannot connect to Kafka**: Verify `KAFKA_BROKERS` in `backend/.env`
- **Backend not running**: Check terminal for errors, restart with `npm run dev`
- **UI shows errors**: Check the "Connection Status" page for detailed diagnostics

### View Logs
```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f kafka
```

---

## Next Steps After Setup

Once Kafka is running:

1. ✅ **Create Topics** - Use the Topics page to create and configure topics
2. ✅ **Publish Messages** - Test message publishing in the Message Browser
3. ✅ **Monitor Consumer Lag** - Check the Consumer Groups page
4. ✅ **Set Up Connectors** - Configure Kafka Connect connectors (if using Docker)
5. ✅ **Register Schemas** - Add schemas via Schema Registry (if using Docker)

---

## Production Deployment

For production use:

1. **Secure the Backend**:
   - Add authentication
   - Use HTTPS
   - Configure CORS properly
   - Use environment-specific configs

2. **Build for Production**:
```bash
# Frontend
cd frontend
npm run build

# Deploy the 'dist' folder to your web server

# Backend
cd backend
npm run build
npm start
```

3. **Use Production Kafka**:
   - Update `KAFKA_BROKERS` to your production cluster
   - Configure SSL/SASL authentication
   - Set up monitoring and alerting

---

Need help? Check the main README.md or open an issue!
