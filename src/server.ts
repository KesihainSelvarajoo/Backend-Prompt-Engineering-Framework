import './setupEnv.js';
import { createServer } from './app.js';
import { getConfig } from './config/index.js';

async function main() {
  const app = await createServer();
  const { port } = getConfig();
  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Server listening on port ${port}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Fatal error on startup', err);
  process.exit(1);
});

