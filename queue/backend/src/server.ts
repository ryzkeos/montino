import { ENV } from './config/environment.js';
import './infrastructure/database/database_connection.js';
import { build_app } from './app.js';
import { ensure_handler_account } from './modules/authentication/authentication_service.js';

const app = await build_app();
await ensure_handler_account(app.log);

try {
  await app.listen({ port: ENV.PORT, host: ENV.HOST });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
