# Quick Start: Connect to Your External Kafka

## Use Case

You have Kafka running on your VPS (173.212.213.2:9092) and want to manage it from this UI running on your local Windows machine.

---

## Step-by-Step Setup (5 minutes)

### 1. Start the Kafka UI Locally

**Option A: Easy Way (Recommended)**
```powershell
# In the kafka-ui folder
.\start-dev.bat
```

**Option B: Manual Way**
```powershell
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm run dev
```

**Wait for both servers to start:**
- Backend: http://localhost:3001
- Frontend: http://localhost:5173

---

### 2. Open the UI

Open your browser to: **http://localhost:5173**

You'll see the dashboard (showing 0 metrics because no cluster is connected yet).

---

### 3. Add Your VPS Kafka

1. Click **"Manage Clusters"** in the left sidebar (⚙️ gear icon under Configuration)

2. Click **"+ Add Cluster"** button

3. Fill in the form:
   ```
   Cluster Name: My VPS Kafka
   Bootstrap Servers: 173.212.213.2:9092
   Client ID: kafka-ui
   ```

4. Leave SASL and SSL disabled (for now)

5. Click **"🩺 Run Diagnostics"** to test the connection
   - If it fails, your VPS Kafka needs configuration (see VPS_KAFKA_SETUP.md)
   - If it succeeds, continue!

6. Click **"Add Cluster"**

---

### 4. Start Managing Your Kafka

Now you can:

**View Topics:**
- Click "Topics" in sidebar
- See all topics on your VPS Kafka
- Click any topic to see partitions, configurations

**Browse Messages:**
- Click a topic → "Browse Messages"
- See real-time messages
- Publish new messages

**Monitor Consumers:**
- Click "Consumer Groups" in sidebar
- See lag per partition
- Monitor offset positions

**Manage Connectors** (if you have Kafka Connect):
- Click "Connectors" in sidebar
- View/pause/restart connectors

**Create Topics:**
- Topics → "+ Create Topic"
- Set partitions, replication factor
- Configure retention, compression, etc.

---

## Example: Publishing a Test Message

1. Topics → Click any topic (or create one)
2. Click "Browse Messages" button
3. Click "Publish Message" button
4. Fill in:
   ```json
   {
     "test": "Hello from Kafka UI!",
     "timestamp": "2025-01-26T00:00:00Z"
   }
   ```
5. Click "Publish"
6. See your message appear in the list!

---

## Real-World Workflow Example

**Scenario:** You're debugging why messages aren't being consumed.

1. **Check Topics** → See if messages are coming in
   - Topics → Your topic → "Browse Messages"
   - See latest messages, partition distribution

2. **Check Consumer Groups** → Find your consumer
   - Consumer Groups → Your group
   - See lag per partition (if lag is growing, consumer is slow)

3. **Check Consumer Offsets**
   - In consumer group details
   - See which partition is behind
   - Can reset offsets if needed

4. **Check Broker Health**
   - Dashboard → See broker status
   - Connection Status → Verify connectivity

All from your local browser, managing remote Kafka!

---

## Multiple Kafka Clusters

You can add multiple clusters and switch between them:

**Add Production Kafka:**
```
Name: Production Kafka
Servers: prod-kafka.example.com:9092
SASL: Enabled (username/password)
SSL: Enabled
```

**Add Staging Kafka:**
```
Name: Staging Kafka  
Servers: staging-kafka.example.com:9092
```

**Add Local Docker Kafka:**
```
Name: Local Dev
Servers: localhost:9092
```

**Switch** between them using the dropdown in the top header!

---

## Connection Status Page

The **"Connection Status"** page is super useful:

- Go to sidebar → "Connection Status"
- Shows:
  - ✅ Kafka broker status
  - ✅ Kafka Connect status (if available)
  - ✅ Schema Registry status (if available)
- Real-time health monitoring
- Detailed error messages if something's wrong
- Docker setup instructions if you don't have Kafka

---

## Troubleshooting Your VPS Connection

If connection fails when adding your VPS cluster:

**Common Issues:**

1. **"Connection timeout"** → Firewall blocking port 9092
   - Fix: Open port on VPS firewall
   - Command: `sudo ufw allow 9092/tcp`

2. **"Connection refused"** → Kafka not listening on public IP
   - Fix: Update `KAFKA_ADVERTISED_LISTENERS` in docker-compose
   - See: VPS_KAFKA_SETUP.md

3. **"Cannot resolve hostname"** → DNS issue
   - Fix: Use IP address instead: `173.212.213.2:9092`

4. **Works from VPS but not from your machine** → Cloud firewall
   - Fix: Check Hetzner/AWS/DigitalOcean security groups
   - Allow inbound port 9092

**Use the built-in diagnostics:**
- When adding cluster, click "🩺 Run Diagnostics"
- Shows exactly which step fails (DNS, port, Kafka protocol)
- Provides specific solutions

---

## What You Can Do (Real Examples)

### 📊 Monitor Production
- Real-time topic metrics
- Consumer lag monitoring
- Broker health checks
- Message throughput

### 🔍 Debug Issues
- Browse messages to verify content
- Check consumer group lag
- Verify topic configurations
- Test message publishing

### ⚙️ Configuration Management
- Create/delete topics
- Update topic configs (retention, compression)
- Manage consumer group offsets
- View partition assignments

### 📝 Data Inspection
- Search messages by key/value
- View message headers and metadata
- Inspect message timestamps
- See partition distribution

### 🔌 Connector Management (if using Kafka Connect)
- View all connectors
- Check connector status
- Restart failed tasks
- View connector configurations

---

## Benefits Over Command Line

Instead of:
```bash
# List topics
ssh user@vps "docker exec kafka kafka-topics --bootstrap-server localhost:9092 --list"

# Describe topic
ssh user@vps "docker exec kafka kafka-topics --bootstrap-server localhost:9092 --describe --topic my-topic"

# Check consumer lag
ssh user@vps "docker exec kafka kafka-consumer-groups --bootstrap-server localhost:9092 --describe --group my-group"

# Browse messages
ssh user@vps "docker exec kafka kafka-console-consumer --bootstrap-server localhost:9092 --topic my-topic --from-beginning --max-messages 10"
```

You get:
- ✅ Visual interface
- ✅ Real-time updates
- ✅ Easy message browsing
- ✅ One-click operations
- ✅ Multiple cluster support
- ✅ No SSH needed

---

## Advanced: Multiple Team Members

1. **Deploy Kafka UI to shared server**
   ```bash
   # On a server accessible to team
   cd backend && npm run build && npm start
   cd frontend && npm run build
   # Serve frontend/dist with nginx
   ```

2. **Everyone accesses same URL**
   - http://kafka-ui.yourcompany.com

3. **Manage shared Kafka clusters**
   - All team members see same clusters
   - Collaborative topic management
   - Shared dashboards

---

## Summary

**What you're doing:**
- Run Kafka UI on your **local Windows machine**
- Connect to Kafka on your **remote VPS** (173.212.213.2)
- Manage everything from your browser

**Why it's useful:**
- Visual interface instead of SSH + commands
- Real-time monitoring
- Easy message browsing
- Quick configuration changes
- Multi-cluster support

**Getting started:**
1. `start-dev.bat` (starts UI locally)
2. Open http://localhost:5173
3. Add cluster: `173.212.213.2:9092`
4. Start managing!

---

## Next Steps

1. **Fix VPS Kafka** (if connection fails)
   - See: VPS_KAFKA_SETUP.md

2. **Add security** (recommended for production)
   - Enable SASL authentication
   - Or restrict firewall to your IP only

3. **Create test topics**
   - Topics → "+ Create Topic"
   - Publish some test messages
   - Browse and verify

4. **Explore features**
   - Try all the pages (Topics, Messages, Consumers)
   - Run diagnostics on different clusters
   - Check connection status page

Happy Kafka managing! 🚀
