
import {
  WorkerOptions,
} from "@livekit/agents";

import { fileURLToPath } from "node:url";

const requiredEnv = [
  "LIVEKIT_URL",
  "LIVEKIT_API_KEY",
  "LIVEKIT_API_SECRET",
];

for (const key of requiredEnv) {
  if (!process.env[key]) {
    throw new Error(`Missing environment variable: ${key}`);
  }
}

const livekitConfig = {
  url: process.env.LIVEKIT_URL,
  apiKey: process.env.LIVEKIT_API_KEY,
  apiSecret: process.env.LIVEKIT_API_SECRET,

  workerOptions: (agentFile) =>
    new WorkerOptions({
      agent: fileURLToPath(agentFile),
    }),
};

export default livekitConfig;
