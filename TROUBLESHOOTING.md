# Kafka Connection Troubleshooting Guide

## 🚨 Common Connectivity Issues & Solutions

Kafka connections can be challenging, especially when connecting from outside networks. This guide helps you diagnose and resolve common issues.

---

## Quick Diagnostics Checklist

Before diving deep, check these basics:

- [ ] **Broker address** is correct (hostname:port)
- [ ] **Port number** is correct (usually 9092, 9093, or 9094)
- [ ] **Network connectivity** - can you reach the host?
- [ ] **Firewall rules** allow outbound connections on the Kafka port
- [ ] **Authentication** credentials (if SASL is required)
- [ ] **SSL/TLS** configuration (if secure connection required)

---

## Issue 1: Connection Refused (ECONNREFUSED)

### Symptoms
```
Error: connect ECONNREFUSED
```

### Causes
1. Kafka broker is not running on that host/port
2. Firewall is blocking the connection
3. Wrong port number
4. Security group rules (in cloud environments)

### Solutions

**Local Kafka:**
```bash
# Check if Kafka is running
docker ps | grep kafka
# OR
ps aux | grep kafka

# Check if port is listening
netstat -an | grep 9092  # Windows
netstat -tln | grep 9092  # Linux/Mac

# Restart Kafka if needed
docker-compose restart kafka
```

**Cloud Kafka (AWS MSK, Confluent Cloud, Azure):**
1. **Check Security Groups** (AWS):
   - Navigate to EC2 → Security Groups
   - Find your cluster's security group
   - Add inbound rule: Type=Custom TCP, Port=9092 (or your port), Source=Your IP

2. **Check Network ACLs**:
   - Ensure Subnet ACLs allow outbound traffic to Kafka port

3. **Verify VPC/VNet Configuration**:
   - For cross-VPC/VNet: Check VPC peering or Transit Gateway
   - For on-premise: Check VPN tunnel status

**Quick Test:**
```bash
# Test basic connectivity (Windows)
Test-NetConnection -ComputerName broker.example.com -Port 9092

# Test basic connectivity (Linux/Mac)
telnet broker.example.com 9092
# OR
nc -zv broker.example.com 9092
```

---

## Issue 2: Connection Timeout

### Symptoms
```
Error: Connection timeout
Request timed out after 5000ms
```

### Causes
1. Firewall blocking outbound connections
2. Network routing issues
3. Host is down or unreachable
4. VPN required but not connected
5. Advertised listeners misconfigured (for Docker/containerized Kafka)

### Solutions

**Check Network Path:**
```bash
# Trace route to broker
tracert broker.example.com  # Windows
traceroute broker.example.com  # Linux/Mac

# Check if DNS resolves
nslookup broker.example.com
```

**For Docker/Local Kafka:**
Check advertised.listeners configuration:
```properties
# server.properties
advertised.listeners=PLAINTEXT://localhost:9092
# If accessing from another machine:
advertised.listeners=PLAINTEXT://192.168.1.100:9092
```

**For Cloud Kafka:**
1. **Check your IP's internet connectivity**
2. **Verify VPN connection** (if required):
   ```bash
   # Check VPN status (example for corporate VPN)
   ipconfig /all  # Windows - look for VPN adapter
   ```

3. **Test from different network**:
   - Try from cloud instance in same VPC/VNet
   - Try from different internet connection

**Firewall Check (Windows):**
```powershell
# Check outbound rules
Get-NetFirewallRule -Direction Outbound | Where-Object {$_.Enabled -eq 'True'}

# Allow outbound on Kafka port
New-NetFirewallRule -DisplayName "Kafka Outbound" -Direction Outbound -LocalPort 9092 -Protocol TCP -Action Allow
```

---

## Issue 3: Authentication Failed (SASL)

### Symptoms
```
Error: SASL authentication failed
Error: Authentication error
```

### Causes
1. Wrong username or password
2. SASL mechanism mismatch
3. User doesn't have permissions
4. API key/secret incorrect (Confluent Cloud)

### Solutions

**Verify Credentials:**
- **Confluent Cloud**: Use API Key as username, API Secret as password
- **AWS MSK**: Use SCRAM credentials created in Secrets Manager
- **Azure Event Hubs**: Username is `$ConnectionString`, password is full connection string

**Check SASL Mechanism:**
Common mechanisms:
- `PLAIN` - Confluent Cloud, basic auth
- `SCRAM-SHA-256` - AWS MSK, secure auth
- `SCRAM-SHA-512` - More secure variant

**Confluent Cloud Example:**
```javascript
{
  brokers: 'pkc-xxxxx.region.aws.confluent.cloud:9092',
  sasl: {
    mechanism: 'plain',  // lowercase!
    username: 'YOUR_API_KEY',
    password: 'YOUR_API_SECRET'
  },
  ssl: true
}
```

**AWS MSK Example:**
```javascript
{
  brokers: 'b-1.cluster.region.amazonaws.com:9096',  // Note: port 9096 for SASL_SSL
  sasl: {
    mechanism: 'scram-sha-512',
    username: 'your-username',
    password: 'your-password'
  },
  ssl: true
}
```

---

## Issue 4: SSL/TLS Errors

### Symptoms
```
Error: SSL routines::certificate verify failed
Error: unable to verify the first certificate
```

### Causes
1. SSL not enabled when broker requires it
2. Self-signed certificate issues
3. Certificate chain incomplete
4. Wrong SSL configuration

### Solutions

**Enable SSL:**
```javascript
{
  ssl: {
    enabled: true
  }
}
```

**For Self-Signed Certificates:**
```javascript
{
  ssl: {
    rejectUnauthorized: false  // Not recommended for production!
  }
}
```

**Cloud Services - SSL Requirements:**
- **Confluent Cloud**: Always requires SSL (port 9092)
- **AWS MSK**: 
  - PLAINTEXT: port 9092 (within VPC only)
  - TLS: port 9094
  - SASL_SSL: port 9096
- **Azure Event Hubs**: Always port 9093 with SSL

---

## Issue 5: DNS Resolution Failed

### Symptoms
```
Error: getaddrinfo ENOTFOUND
Error: Name or service not known
```

### Causes
1. Hostname doesn't exist
2. DNS server issues
3. No internet connection
4. Private DNS not accessible

### Solutions

**Test DNS:**
```bash
# Windows
nslookup broker.example.com

# Linux/Mac
dig broker.example.com
host broker.example.com
```

**Workarounds:**
1. **Use IP address instead of hostname** (if known):
   ```
   brokers: '192.168.1.100:9092'
   ```

2. **Add to hosts file** (temporary fix):
   ```
   # Windows: C:\Windows\System32\drivers\etc\hosts
   # Linux/Mac: /etc/hosts
   192.168.1.100  broker.example.com
   ```

3. **Check DNS settings**:
   - Verify correct DNS server is configured
   - For private/internal hosts, may need corporate DNS or VPN

---

## Cloud-Specific Troubleshooting

### AWS MSK

**Common Issues:**
1. **Wrong port for security protocol**:
   - Plaintext: 9092 (VPC only)
   - TLS: 9094
   - SASL_SCRAM: 9096
   - IAM auth: 9098

2. **Security Group doesn't allow traffic**:
   - Go to MSK Console → View client information
   - Note the security group
   - Edit to allow your IP on the correct port

3. **Not in same VPC**:
   - MSK is only accessible from same VPC by default
   - Need VPC peering, Transit Gateway, or VPN for external access

**Quick Fix:**
```javascript
// Use the correct port for your auth method
{
  brokers: 'b-1.mycluster.xxxxx.kafka.region.amazonaws.com:9096',  // SASL_SCRAM
  sasl: {
    mechanism: 'scram-sha-512',
    username: 'user',
    password: 'pass'
  },
  ssl: true
}
```

### Confluent Cloud

**Common Issues:**
1. **Not using SSL**:
   - Confluent Cloud ALWAYS requires SSL
   
2. **Wrong SASL mechanism**:
   - Must use `plain` (lowercase)

3. **Using cluster password instead of API key**:
   - Create API key in Cloud Console
   - Use API key/secret, not cluster credentials

**Quick Fix:**
```javascript
{
  brokers: 'pkc-xxxxx.region.cloud.confluent.cloud:9092',
  sasl: {
    mechanism: 'plain',  // Must be lowercase
    username: '<API_KEY>',
    password: '<API_SECRET>'
  },
  ssl: true  // Required!
}
```

### Azure Event Hubs

**Common Issues:**
1. **Not using connection string format**:
   - Username MUST be `$ConnectionString`
   - Password is full connection string

2. **Wrong port**:
   - Must use port 9093

**Quick Fix:**
```javascript
{
  brokers: '<namespace>.servicebus.windows.net:9093',
  sasl: {
    mechanism: 'plain',
    username: '$ConnectionString',  // Literal string!
    password: 'Endpoint=sb://...'  // Full connection string
  },
  ssl: true
}
```

---

## Using the Built-in Diagnostics Tool

The Kafka UI includes a comprehensive diagnostics tool:

1. Open **"Manage Clusters"** in the sidebar
2. Click **"+ Add Cluster"**
3. Fill in your broker details
4. Click **"🩺 Run Diagnostics"** (not just "Quick Test")

The diagnostics will:
- ✅ Test DNS resolution for each broker
- ✅ Test TCP port connectivity
- ✅ Test Kafka protocol connection
- ✅ Detect common configuration issues
- ✅ Provide specific solutions for problems found

### What Each Test Means:

**🌐 DNS Resolution:**
- ✅ Pass: Hostname resolves to an IP
- ❌ Fail: Can't find the hostname → Check DNS or use IP

**🔌 Port Connectivity:**
- ✅ Pass: Can establish TCP connection
- ❌ Fail: Port unreachable → Check firewall, security groups, or if Kafka is running

**⚡ Kafka Protocol:**
- ✅ Pass: Successfully connected to Kafka cluster!
- ❌ Fail: Can connect to port but Kafka protocol fails → Check SASL/SSL configuration

---

## Still Having Issues?

### Collect This Information:
1. **Error message** (full text)
2. **Broker address** you're trying to connect to
3. **Network location** (same network, internet, cloud region)
4. **Kafka type** (local Docker, AWS MSK, Confluent Cloud, etc.)
5. **Authentication** (none, SASL mechanism, SSL yes/no)
6. **Diagnostics results** from the UI tool

### Test from Command Line:

```bash
# Test with kafkacat (kcat)
kcat -L -b broker.example.com:9092

# Test with kafka-console-consumer
kafka-console-consumer --bootstrap-server broker.example.com:9092 --list
```

### Network Debugging Tools:

```bash
# Windows
Test-NetConnection broker.example.com -Port 9092
tracert broker.example.com

# Linux/Mac
nc -zv broker.example.com 9092
telnet broker.example.com 9092
traceroute broker.example.com
```

---

## Prevention Tips

1. **Document your setup**: Keep notes on ports, security groups, auth methods
2. **Use connection templates**: Save working configurations as templates
3. **Test from inside network first**: Especially for cloud setups
4. **Check logs**: Look at Kafka broker logs for server-side errors
5. **Start simple**: Test without SASL/SSL first, then add gradually

--- 

**Remember**: Most Kafka connection issues are network/firewall related, not Kafka itself!
