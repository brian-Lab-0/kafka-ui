# Quick Start with Docker

This guide helps you quickly set up a complete Kafka environment using Docker.

## Prerequisites

- Docker Desktop installed and running
- Docker Compose available

## Starting Kafka

1. **Start all services** (Kafka, Zookeeper, Kafka Connect, Schema Registry):

```bash
docker-compose up -d
```

2. **Check status**:

```bash
docker-compose ps
```

You should see all services running:
- `kafka-ui-zookeeper` on port 2181
- `kafka-ui-broker` on port 9092
- `kafka-ui-connect` on port 8083
- `kafka-ui-schema-registry` on port 8081

3. **View logs** (if needed):

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f kafka
```

## Stopping Kafka

```bash
# Stop and keep data
docker-compose stop

# Stop and remove containers (keeps data volumes)
docker-compose down

# Remove everything including data
docker-compose down -v
```

## Testing the Connection

Once services are running, refresh your Kafka UI at http://localhost:5173

The dashboard should now show:
- ✅ Connected brokers
- ✅ Topics (if any exist)
- ✅ Consumer groups
- ✅ Kafka Connect available
- ✅ Schema Registry available

## Creating Test Data

Create a test topic:

```bash
docker exec -it kafka-ui-broker kafka-topics --create --topic test-topic --bootstrap-server localhost:9092 --partitions 3 --replication-factor 1
```

Produce some messages:

```bash
docker exec -it kafka-ui-broker kafka-console-producer --topic test-topic --bootstrap-server localhost:9092
# Type messages and press Enter
# Press Ctrl+C to exit
```

Then browse them in the UI!

## Troubleshooting

**Services won't start:**
- Ensure Docker Desktop is running
- Check if ports are already in use (9092, 8083, 8081, 2181)
- Try `docker-compose down -v` and start fresh

**Can't connect from UI:**
- Verify services are running: `docker-compose ps`
- Check backend `.env` has `KAFKA_BROKERS=localhost:9092`
- Restart backend server: `cd backend && npm run dev`
