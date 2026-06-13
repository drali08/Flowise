// Dev entry point. Boots the service with the seeded KB, spins up a demo
// network + one routed case, and starts the HTTP API.
import { bootstrap, seedDemoNetwork } from './app/bootstrap.ts';
import { createServer } from './api/server.ts';

const PORT = Number(process.env.PORT ?? 4000);

async function main(): Promise<void> {
    const { service } = await bootstrap();
    const demo = await seedDemoNetwork(service);
    const server = createServer(service);
    server.listen(PORT, () => {
        console.log(`Mind Swarm (ID Edition) API listening on http://localhost:${PORT}`);
        console.log('Demo seeded:', JSON.stringify(demo, null, 2));
        console.log('Try: curl http://localhost:' + PORT + '/health');
    });
}

main().catch((err) => {
    console.error('Fatal:', err);
    process.exit(1);
});
