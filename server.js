import { createServer } from "./src/server-app.js";

const server = createServer();
console.log(`VoltCalc Pro berjalan di http://localhost:${server.port}`);