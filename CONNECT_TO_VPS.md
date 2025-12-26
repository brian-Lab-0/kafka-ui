# Quick Fix: Connect to Your VPS Kafka (173.212.213.2)

## Current Problem
Backend keeps trying localhost:9092 instead of your VPS at 173.212.213.2

## Solution (5 Simple Steps)

### Step 1: Make Sure VPS Kafka is Configured for External Access

On your VPS, update your docker-compose.yml or Kafka config:

```yaml
kafka:
  environment:
    KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://173.212.213.2:9092
    KAFKA_LISTENERS: PLAINTEXT://0.0.0.0:9092
```

Then restart:
```bash
docker-compose down
docker-compose up -d
```

### Step 2: Open Firewall on VPS

```bash
sudo ufw allow 9092/tcp
sudo ufw status
```

### Step 3: Start Kafka UI (if not already running)

In kafka-ui folder:
```bash
start-dev.bat
```

Wait for both servers to start.

### Step 4: Add VPS Cluster in UI

1. Open browser: **http://localhost:5173**

2. Click **"Manage Clusters"** in left sidebar (under Configuration)

3. Click **"+ Add Cluster"** button

4. Fill in:
   ```
   Cluster Name: My VPS Kafka
   Bootstrap Servers: 173.212.213.2:9092
   Client ID: kafka-ui
   ```

5. Leave SASL and SSL **UNCHECKED** (for now)

6. Click **"🩺 Run Diagnostics"** 
   - This will test the connection
   - Should show DNS ✅, Port ✅, Kafka ✅

7. If diagnostics pass, click **"Add Cluster"**

### Step 5: Select Your VPS Cluster

1. Look at the **top header** of the page

2. Find the **dropdown** (currently shows "Local Kafka (localhost:9092)")

3. Click it and select **"My VPS Kafka"**

4. Now the UI will connect to your VPS!

---

## Expected Result

After selecting your VPS cluster:
- Dashboard should show your VPS Kafka metrics
- Topics page shows topics from VPS
- No more localhost:9092 errors

---

## If Diagnostics Fail

### Test 1: Can you reach the VPS from your machine?

```bash
ping 173.212.213.2
```

Should respond. If not, check network/VPN.

### Test 2: Is port 9092 open?

```bash
Test-NetConnection -ComputerName 173.212.213.2 -Port 9092
```

Should show `TcpTestSucceeded : True`

If **False**:
- Firewall on VPS is blocking
- OR Kafka not configured for external listeners
- OR cloud provider firewall (Hetzner/AWS security groups)

### Test 3: Check Kafka logs on VPS

```bash
docker logs kafka | tail -50
```

Look for lines like:
```
[KafkaServer id=1] started (kafka.server.KafkaServer)
```

And check what listeners are configured.

---

## Why Does It Keep Trying localhost?

The backend uses cluster configurations. If you haven't added your VPS cluster through the UI yet, it falls back to the default which is localhost:9092 from the `.env` file.

**The fix:** Add your cluster as shown in Step 4 above!

---

## Quick Test (Without UI)

To verify your VPS Kafka is accessible from your machine:

```bash
# If you have kafkacat/kcat installed:
kcat -b 173.212.213.2:9092 -L

# Or with telnet:
telnet 173.212.213.2 9092
# Press Ctrl+] then type quit to exit
```

If these work, the UI should too!

---

## Still Not Working?

1. **Check VPS Kafka config:**
   ```bash
   docker exec kafka cat /etc/kafka/server.properties | grep advertised.listeners
   ```
   
   Should include: `advertised.listeners=PLAINTEXT://173.212.213.2:9092`

2. **Check if Kafka is actually listening:**
   ```bash
   docker exec kafka netstat -tuln | grep 9092
   ```
   
   Should show: `0.0.0.0:9092` or `:::9092`

3. **Try from VPS itself:**
   ```bash
   docker exec kafka kafka-broker-api-versions --bootstrap-server localhost:9092
   ```
   
   Should list versions. If this fails, Kafka itself has issues.

---

Need help? Run the diagnostics tool in the UI - it will tell you exactly what's wrong!
