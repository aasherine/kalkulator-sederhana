import { describe, expect, test, beforeAll, afterAll } from "bun:test";
import { createServer } from "../src/server-app.js";

let server;
let baseUrl;

beforeAll(() => {
  server = createServer(0); // Port acak agar tidak bentrok di runner CI
  baseUrl = `http://localhost:${server.port}`;
});

afterAll(() => {
  server.stop(true);
});

describe("Integration Test - API Endpoints", () => {
  test("GET / menampilkan kalkulator sederhana", async () => {
    const response = await fetch(`${baseUrl}/`);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toContain("<title>Kalkulator Sederhana</title>");
    expect(html).toContain('src="/calculator.js"');
  });

  test("GET /calculator.js menyajikan aplikasi kalkulator", async () => {
    const response = await fetch(`${baseUrl}/calculator.js`);
    const script = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("javascript");
    expect(script).toContain("calculateResult");
  });

  test("POST /api/estimate-appliances mengembalikan status 200 dan breakdown valid", async () => {
    const response = await fetch(`${baseUrl}/api/estimate-appliances`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tariffKey: "R1_1300",
        ppjPercent: 3,
        appliances: [
          { name: "PC Gaming", watt: 450, hoursPerDay: 4, qty: 1, daysPerMonth: 30 },
        ],
      }),
    });

    const json = await response.json();
    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.summary.kwh).toBe(54);
  });

  test("POST /api/estimate-appliances mengembalikan status 400 jika data negatif", async () => {
    const response = await fetch(`${baseUrl}/api/estimate-appliances`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tariffKey: "R1_1300",
        appliances: [{ name: "Error Device", watt: -100, hoursPerDay: 5, qty: 1 }],
      }),
    });

    expect(response.status).toBe(400);
  });
});