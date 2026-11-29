import { calculateBillFromKwh, estimateFromAppliances } from "./calculator.js";
import { TARIFF_RATES, DEFAULT_APPLIANCES } from "./tariffs.js";

export function createServer(port = process.env.PORT || 3000) {
  return Bun.serve({
    port,
    async fetch(req) {
      const url = new URL(req.url);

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

      if (url.pathname === "/" || url.pathname === "/index.html") {
        return new Response(Bun.file("./public/index.html"), {
          headers: { "Content-Type": "text/html" },
        });
      }

      return new Response("Not Found", { status: 404 });
    },
  });
}
