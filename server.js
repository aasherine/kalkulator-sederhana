import { createServer } from "./src/server-app.js";

const server = createServer();
console.log(`Kalkulator Sederhana berjalan di http://localhost:${server.port}`);