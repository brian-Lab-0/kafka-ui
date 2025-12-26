import { Router, Request, Response } from 'express';
import { Kafka } from 'kafkajs';
import net from 'net';
import dns from 'dns';
import { promisify } from 'util';

const router = Router();
const dnsLookup = promisify(dns.lookup);
const dnsResolve4 = promisify(dns.resolve4);

// Comprehensive connection diagnostics
router.post('/diagnose', async (req: Request, res: Response) => {
    try {
        const { brokers, clientId, sasl, ssl } = req.body;

        if (!brokers) {
            return res.status(400).json({
                success: false,
                error: 'Bootstrap servers are required'
            });
        }

        const brokerList = brokers.split(',').map((b: string) => b.trim());
        const diagnostics: any = {
            timestamp: new Date().toISOString(),
            brokers: [],
            overallStatus: 'unknown',
            recommendations: [],
            detectedIssues: [],
        };

        // Test each broker
        for (const broker of brokerList) {
            const [host, portStr] = broker.split(':');
            const port = parseInt(portStr) || 9092;

            const brokerDiag: any = {
                broker,
                host,
                port,
                tests: {},
            };

            // 1. DNS Resolution Test
            try {
                const resolved = await dnsLookup(host);
                brokerDiag.tests.dnsResolution = {
                    status: 'pass',
                    message: `✅ DNS resolved to ${resolved.address}`,
                    ip: resolved.address,
                };
            } catch (dnsError: any) {
                brokerDiag.tests.dnsResolution = {
                    status: 'fail',
                    message: `❌ DNS resolution failed: ${dnsError.message}`,
                    error: dnsError.message,
                };
                diagnostics.detectedIssues.push({
                    severity: 'critical',
                    issue: `Cannot resolve hostname: ${host}`,
                    solution: 'Check if the hostname is correct. Try using an IP address instead if DNS is not available.',
                });
            }

            // 2. Port Connectivity Test (TCP)
            try {
                await new Promise<void>((resolve, reject) => {
                    const socket = net.createConnection({ host, port, timeout: 3000 });

                    socket.on('connect', () => {
                        socket.end();
                        resolve();
                    });

                    socket.on('timeout', () => {
                        socket.destroy();
                        reject(new Error('Connection timeout'));
                    });

                    socket.on('error', (err) => {
                        reject(err);
                    });
                });

                brokerDiag.tests.portConnectivity = {
                    status: 'pass',
                    message: `✅ TCP connection successful to ${host}:${port}`,
                };
            } catch (portError: any) {
                brokerDiag.tests.portConnectivity = {
                    status: 'fail',
                    message: `❌ Cannot connect to ${host}:${port}`,
                    error: portError.message,
                };

                if (portError.message.includes('ECONNREFUSED')) {
                    diagnostics.detectedIssues.push({
                        severity: 'critical',
                        issue: `Port ${port} on ${host} is not accessible (connection refused)`,
                        solution: 'Possible causes:\n' +
                            '1. Kafka is not running on this host/port\n' +
                            '2. Firewall is blocking the connection\n' +
                            '3. Wrong port number\n' +
                            '4. Security group rules (if cloud)\n' +
                            'Verify: telnet ' + host + ' ' + port,
                    });
                } else if (portError.message.includes('timeout')) {
                    diagnostics.detectedIssues.push({
                        severity: 'critical',
                        issue: `Connection timeout to ${host}:${port}`,
                        solution: 'Possible causes:\n' +
                            '1. Firewall blocking outbound connections\n' +
                            '2. Network routing issues\n' +
                            '3. Host is down\n' +
                            '4. VPN required but not connected\n' +
                            'For cloud Kafka: Check security groups and network ACLs',
                    });
                }
            }

            diagnostics.brokers.push(brokerDiag);
        }

        // 3. Kafka Protocol Test (if TCP passed)
        const anyBrokerReachable = diagnostics.brokers.some(
            (b: any) => b.tests.portConnectivity?.status === 'pass'
        );

        if (anyBrokerReachable) {
            const kafkaConfig: any = {
                clientId: clientId || 'kafka-ui-diagnostics',
                brokers: brokerList,
                connectionTimeout: 5000,
                requestTimeout: 5000,
                retry: {
                    retries: 0,
                },
            };

            if (sasl && sasl.username && sasl.password) {
                kafkaConfig.sasl = {
                    mechanism: sasl.mechanism || 'plain',
                    username: sasl.username,
                    password: sasl.password,
                };
            }

            if (ssl && ssl.enabled) {
                kafkaConfig.ssl = {
                    rejectUnauthorized: false,
                };
            }

            const kafka = new Kafka(kafkaConfig);
            const admin = kafka.admin();

            try {
                await admin.connect();
                const cluster = await admin.describeCluster();
                await admin.disconnect();

                diagnostics.kafkaConnection = {
                    status: 'pass',
                    message: '✅ Successfully connected to Kafka cluster',
                    clusterInfo: {
                        clusterId: cluster.clusterId,
                        brokerCount: cluster.brokers.length,
                        brokers: cluster.brokers.map(b => `${b.host}:${b.port}`),
                    },
                };

                diagnostics.overallStatus = 'healthy';

            } catch (kafkaError: any) {
                diagnostics.kafkaConnection = {
                    status: 'fail',
                    message: `❌ Kafka protocol error: ${kafkaError.message}`,
                    error: kafkaError.message,
                };

                // Parse Kafka-specific errors
                if (kafkaError.message.includes('SASL')) {
                    diagnostics.detectedIssues.push({
                        severity: 'critical',
                        issue: 'SASL authentication failed',
                        solution: '1. Verify username and password are correct\n' +
                            '2. Check SASL mechanism matches server (PLAIN, SCRAM-SHA-256, etc.)\n' +
                            '3. Ensure user has proper ACL permissions\n' +
                            '4. For Confluent Cloud, use API Key as username and API Secret as password',
                    });
                }

                if (kafkaError.message.includes('SSL') || kafkaError.message.includes('TLS')) {
                    diagnostics.detectedIssues.push({
                        severity: 'high',
                        issue: 'SSL/TLS connection failed',
                        solution: '1. Enable SSL in configuration if broker requires it\n' +
                            '2. Check if certificates are valid\n' +
                            '3. For self-signed certificates, SSL verification may need to be disabled',
                    });
                }

                if (kafkaError.message.includes('This server is not the leader')) {
                    diagnostics.detectedIssues.push({
                        severity: 'medium',
                        issue: 'Connected to broker but it\'s not the leader',
                        solution: 'This is usually temporary. The client should retry.\n' +
                            'Check: advertised.listeners configuration on Kafka brokers',
                    });
                }

                diagnostics.overallStatus = 'kafka_error';
            }
        } else {
            diagnostics.overallStatus = 'network_error';
            diagnostics.kafkaConnection = {
                status: 'skip',
                message: '⚠️ Skipped Kafka test - no brokers reachable via TCP',
            };
        }

        // Generate recommendations
        if (diagnostics.detectedIssues.length === 0) {
            diagnostics.recommendations.push('✅ All diagnostics passed! Your configuration looks good.');
        } else {
            diagnostics.recommendations.push('Review the detected issues below and apply suggested solutions.');

            // Add network-specific recommendations
            const hasTimeouts = diagnostics.detectedIssues.some((i: any) =>
                i.issue.includes('timeout')
            );

            if (hasTimeouts) {
                diagnostics.recommendations.push(
                    '🔒 For cloud Kafka (AWS MSK, Confluent Cloud, Azure Event Hubs):\n' +
                    '   • Ensure your machine can reach the cloud network\n' +
                    '   • Check VPN connection if required\n' +
                    '   • Verify security group/firewall rules allow outbound connections\n' +
                    '   • For AWS: Check VPC peering or Transit Gateway configuration'
                );
            }
        }

        res.json(diagnostics);

    } catch (error: any) {
        console.error('Diagnostics error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to run diagnostics',
            details: error.message,
        });
    }
});

export default router;
