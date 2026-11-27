import { create_app } from "./app.js";
import { env } from "./config/env.js";
import { bootstrap_database } from "./db/bootstrap.js";

bootstrap_database();

create_app().listen(env.PORT, env.HOST, () => {
  console.log(`tree api listening on http://${env.HOST}:${env.PORT}`);
});
