import { calculateBillFromKwh, estimateFromAppliances } from "./calculator.js";
import { TARIFF_RATES, DEFAULT_APPLIANCES } from "./tariffs.js";

const staticFiles = {
  "/": { path: "./public/index.html", contentType: "text/html; charset=utf-8" },
  "/index.html": { path: "./public/index.html", contentType: "text/html; charset=utf-8" },
  "/calculator.js": { path: "./public/calculator.js", contentType: "text/javascript; charset=utf-8" },
  "/calculator-core.js": { path: "./public/calculator-core.js", contentType: "text/javascript; charset=utf-8" },
};

export function createServer(port = process.env.PORT || 3000) {
  return Bun.serve({
    port,
    async fetch(req) {
      const url = new URL(req.url);
      const staticFile = staticFiles[url.pathname];

      if (req.method === "GET" && staticFile) {
        return new Response(Bun.file(staticFile.path), {
          headers: { "Content-Type": staticFile.contentType },
        });
      }

      if (url.pathname === "/api/init" && req.method === "GET") {
        return Response.json({
          tariffs: TARIFF_RATES,
          defaultAppliances: DEFAULT_APPLIANCES,
        });
      }

      if (url.pathname === "/api/calculate-kwh" && req.method === "POST") {
        try {
          const body = await req.json();
          const result = calculateBillFromKwh(
            Number(body.kwh),
            body.tariffKey,
            Number(body.ppjPercent ?? 3)
          );
          return Response.json({ success: true, data: result });
        } catch (err) {
          return Response.json({ success: false, error: err.message }, { status: 400 });
        }
      }

      if (url.pathname === "/api/estimate-appliances" && req.method === "POST") {
        try {
          const body = await req.json();
          const result = estimateFromAppliances(
            body.appliances,
            body.tariffKey,
            Number(body.ppjPercent ?? 3)
          );
          return Response.json({ success: true, data: result });
        } catch (err) {
          return Response.json({ success: false, error: err.message }, { status: 400 });
        }
      }

      return new Response("Not Found", { status: 404 });
    },
  });
}
