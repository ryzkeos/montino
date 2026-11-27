import { env } from './config/env.js';
import { create_schema } from './db/schema.js';
import { seed_defaults } from './db/seed.js';
import { purge_expired_sessions } from './services/session_service.js';
import { create_app } from './app.js';

create_schema();
seed_defaults();
purge_expired_sessions();

const app = create_app();
app.listen(env.port, env.host, () => {
  console.log(`ayala parking api listening on ${env.host}:${env.port}`);
});
