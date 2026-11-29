import { create_app } from "./app.js";
import { env } from "./config/env.js";
import { create_schema } from "./db/schema.js";

create_schema();

create_app().listen(env.PORT, env.HOST, () => {
  console.log(`film directory api listening on http://${env.HOST}:${env.PORT}`);
});
