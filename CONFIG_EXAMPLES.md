# Configuration Examples

This guide shows you how to configure the Kafka UI for different setups.

## Quick Configuration

1. Open the Kafka UI at http://localhost:5173
2. Click "Manage Clusters" in the sidebar (⚙️ icon under Configuration)
3. Click "+ Add Cluster"
4. Fill in your Kafka details
5. Click "Add Cluster"
6. Select your cluster from the dropdown in the header

Your configuration is saved in your browser's localStorage and will persist across sessions.

---

## Example Configurations

### 1. Local Kafka (Default)

**Use Case**: Development with local Kafka via Docker or manual installation

```
Cluster Name: Local Kafka
Bootstrap Servers: localhost:9092
Client ID: kafka-ui
SASL: Disabled
SSL: Disabled
```

---

### 2. Confluent Cloud

**Use Case**: Managed Kafka in Confluent Cloud

```
Cluster Name: Confluent Cloud Production
Bootstrap Servers: pkc-xxxxx.us-east-1.aws.confluent.cloud:9092
Client ID: kafka-ui

✅ Enable SASL:
  Mechanism: PLAIN
  Username: <Your API Key>
  Password: <Your API Secret>

✅ Enable SSL
```

**Where to find your credentials:**
- Log in to Confluent Cloud
- Go to your cluster → API Keys
- Create a new API key or use existing
- Use the API Key as username and API Secret as password

---

### 3. AWS MSK (Amazon Managed Streaming for Kafka)

**Use Case**: AWS MSK cluster

#### Without Authentication (Private VPC)
```
Cluster Name: AWS MSK Production
Bootstrap Servers: b-1.mycluster.xxxxx.kafka.us-east-1.amazonaws.com:9092,b-2.mycluster.xxxxx.kafka.us-east-1.amazonaws.com:9092
Client ID: kafka-ui
SASL: Disabled
SSL: Disabled
```

#### With IAM Authentication
```
Cluster Name: AWS MSK Production  
Bootstrap Servers: b-1.mycluster.xxxxx.kafka.us-east-1.amazonaws.com:9094
Client ID: kafka-ui

✅ Enable SASL:
  Mechanism: SCRAM-SHA-512
  Username: <Your username>
  Password: <Your password>

✅ Enable SSL
```

**Where to find bootstrap servers:**
- AWS Console → MSK → Your cluster → View client information
- Copy the bootstrap servers list

---

### 4. Azure Event Hubs (Kafka Compatible)

**Use Case**: Azure Event Hubs with Kafka protocol

```
Cluster Name: Azure Event Hubs
Bootstrap Servers: <namespace>.servicebus.windows.net:9093
Client ID: kafka-ui

✅ Enable SASL:
  Mechanism: PLAIN
  Username: $ConnectionString
  Password: <Your connection string>

✅ Enable SSL
```

**Where to find connection string:**
- Azure Portal → Event Hubs Namespace
- Shared access policies → RootManageSharedAccessKey
- Copy the connection string

---

### 5. Self-Hosted Kafka with SASL/SCRAM

**Use Case**: Your own Kafka cluster with SCRAM authentication

```
Cluster Name: Production Kafka
Bootstrap Servers: kafka1.example.com:9092,kafka2.example.com:9092,kafka3.example.com:9092
Client ID: kafka-ui

✅ Enable SASL:
  Mechanism: SCRAM-SHA-256
  Username: kafka-admin
  Password: <Your password>

Optional: Enable SSL if using TLS
```

---

### 6. Multiple Environments

You can configure multiple clusters and switch between them:

**Development**
```
Name: Dev Kafka
Servers: dev-kafka.example.com:9092
```

**Staging**
```
Name: Staging Kafka  
Servers: staging-kafka.example.com:9092
SASL: PLAIN (with credentials)
```

**Production**
```
Name: Production Kafka
Servers: prod-kafka1.example.com:9092,prod-kafka2.example.com:9092
SASL: SCRAM-SHA-512 (with credentials)
SSL: Enabled
```

Switch between them using the dropdown in the top header!

---

## Testing Your Configuration

After adding a cluster:

1. **Select the cluster** from the dropdown in the header
2. **Go to "Connection Status"** page
3. Check if the Kafka service shows "✅ healthy"
4. If connection fails, check:
   - Bootstrap servers are correct
   - Network connectivity (firewall, VPN, security groups)
   - Authentication credentials
   - Ports are accessible

---

## Security Best Practices

### ⚠️ Important Notes

1. **Credentials Storage**: Passwords are stored in browser localStorage
   - They're not encrypted
   - Clear browser data will delete them
   - Don't use on shared computers for production clusters

2. **Production Access**:
   - Use read-only credentials when possible
   - Create dedicated service accounts
   - Implement IP whitelisting if available
   - Consider deploying the UI in a secure environment

3. **Network Security**:
   - Use SSL/TLS for production
   - Deploy UI behind VPN for sensitive environments
   - Use private networking when available (VPC, private endpoints)

---

## Troubleshooting

### Connection Refused
- Verify broker addresses and ports
- Check firewall rules
- Ensure Kafka is running

### Authentication Failed
- Verify credentials are correct
- Check SASL mechanism matches server
- Ensure user has proper permissions

### SSL Errors
- Verify SSL is enabled on Kafka
- Check certificate validity
- Ensure client can validate certificates

### Can't See Topics/Consumer Groups
- Check ACL permissions for your user
- Verify user has describe/read permissions
- Check cluster authorization settings

---

## Advanced: Environment Variables (Backend)

For production deployments, you can also configure clusters via backend environment variables:

**backend/.env**
```env
# Primary Cluster
KAFKA_BROKERS=prod1.example.com:9092,prod2.example.com:9092
KAFKA_CLIENT_ID=kafka-ui-prod
KAFKA_SASL_MECHANISM=SCRAM-SHA-512
KAFKA_SASL_USERNAME=your-username
KAFKA_SASL_PASSWORD=your-password

# Kafka Connect
KAFKA_CONNECT_URL=http://connect.example.com:8083

# Schema Registry  
SCHEMA_REGISTRY_URL=http://schema-registry.example.com:8081
```

Restart the backend server after making changes:
```bash
cd backend
npm run dev
```

---

## Need Help?

- Check the [Connection Status](http://localhost:5173/connection) page for diagnostics
- Review the [Getting Started Guide](./GETTING_STARTED.md)
- See the [Main README](./README.md) for more information
