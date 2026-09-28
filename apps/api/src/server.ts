import { createApp } from "./app.js";
import { env } from "./lib/env.js";

createApp().listen(env.PORT, () => {
  console.log(`API rodando em http://localhost:${env.PORT}`);
});
