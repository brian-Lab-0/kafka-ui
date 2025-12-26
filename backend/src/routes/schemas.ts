import { Router, Request, Response } from 'express';
import axios from 'axios';
import { config } from '../kafka/config.js';

const router = Router({ mergeParams: true });

const registryUrl = config.schemaRegistry.url;

// List all schemas
router.get('/', async (_req: Request, res: Response) => {
    try {
        const response = await axios.get(`${registryUrl}/subjects`);
        const subjects = response.data;

        // Get latest version for each subject
        const schemasWithVersions = await Promise.all(
            subjects.map(async (subject: string) => {
                try {
                    const versionsResponse = await axios.get(`${registryUrl}/subjects/${subject}/versions`);
                    const latestVersion = Math.max(...versionsResponse.data);

                    const schemaResponse = await axios.get(
                        `${registryUrl}/subjects/${subject}/versions/${latestVersion}`
                    );

                    return {
                        subject,
                        version: latestVersion,
                        id: schemaResponse.data.id,
                        schema: schemaResponse.data.schema,
                    };
                } catch (error) {
                    return {
                        subject,
                        error: 'Could not fetch schema',
                    };
                }
            })
        );

        res.json(schemasWithVersions);
    } catch (error: any) {
        if (error.code === 'ECONNREFUSED') {
            return res.status(503).json({
                error: 'Schema Registry is not available',
                url: registryUrl,
            });
        }
        res.status(500).json({ error: error.message });
    }
});

// Get schema versions for a subject
router.get('/:subject', async (req: Request, res: Response) => {
    try {
        const { subject } = req.params;

        const versionsResponse = await axios.get(`${registryUrl}/subjects/${subject}/versions`);
        const versions = versionsResponse.data;

        const schemasWithDetails = await Promise.all(
            versions.map(async (version: number) => {
                try {
                    const schemaResponse = await axios.get(
                        `${registryUrl}/subjects/${subject}/versions/${version}`
                    );

                    return {
                        version,
                        id: schemaResponse.data.id,
                        schema: schemaResponse.data.schema,
                    };
                } catch (error) {
                    return {
                        version,
                        error: 'Could not fetch schema',
                    };
                }
            })
        );

        res.json({
            subject,
            versions: schemasWithDetails,
        });
    } catch (error: any) {
        if (error.response?.status === 404) {
            return res.status(404).json({ error: 'Subject not found' });
        }
        res.status(500).json({ error: error.message });
    }
});

// Register a new schema
router.post('/', async (req: Request, res: Response) => {
    try {
        const { subject, schema, schemaType = 'AVRO' } = req.body;

        if (!subject || !schema) {
            return res.status(400).json({ error: 'Subject and schema are required' });
        }

        const response = await axios.post(
            `${registryUrl}/subjects/${subject}/versions`,
            {
                schema: typeof schema === 'string' ? schema : JSON.stringify(schema),
                schemaType,
            }
        );

        res.status(201).json({
            id: response.data.id,
            subject,
            version: response.data.version,
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Delete a schema subject
router.delete('/:subject', async (req: Request, res: Response) => {
    try {
        const { subject } = req.params;

        await axios.delete(`${registryUrl}/subjects/${subject}`);

        res.json({ message: 'Subject deleted successfully', subject });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
