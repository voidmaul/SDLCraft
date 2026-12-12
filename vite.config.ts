import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import {
  sendContactEmail,
  validateContactPayload,
} from "./server/contact";

// Endpoint /api/contact untuk pengembangan lokal. Di produksi, Vercel
// menjalankan `api/contact.ts` dengan environment variable yang sama.
function contactApiPlugin(env: Record<string, string>): Plugin {
  return {
    name: "sdlc-contact-api",
    configureServer(server) {
      server.middlewares.use("/api/contact", (req, res) => {
        const request = req as unknown as {
          method?: string;
          on: (event: string, listener: (...args: unknown[]) => void) => void;
          destroy: () => void;
        };
        const response = res as unknown as {
          statusCode: number;
          setHeader: (name: string, value: string) => void;
          end: (body?: string) => void;
        };

        const send = (status: number, body: unknown) => {
          response.statusCode = status;
          response.setHeader("Content-Type", "application/json");
          response.end(JSON.stringify(body));
        };

        if (request.method !== "POST") {
          send(405, { ok: false, error: "Metode tidak didukung." });
          return;
        }

        let raw = "";
        request.on("data", (chunk) => {
          raw += String(chunk);
          if (raw.length > 6_000_000) request.destroy();
        });
        request.on("error", () =>
          send(500, { ok: false, error: "Gagal membaca permintaan." }),
        );
        request.on("end", () => {
          void (async () => {
            let parsed: unknown;
            try {
              parsed = JSON.parse(raw);
            } catch {
              send(400, { ok: false, error: "Format permintaan tidak valid." });
              return;
            }

            const validation = validateContactPayload(parsed);
            if (!validation.ok) {
              send(400, { ok: false, error: validation.error });
              return;
            }

            const result = await sendContactEmail(validation.data, {
              apiKey: env.RESEND_API_KEY ?? "",
              from: env.RESEND_FROM_EMAIL,
              to: env.CONTACT_TO_EMAIL,
            });
            send(result.ok ? 200 : 502, result);
          })();
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");

  return {
    plugins: [react(), contactApiPlugin(env)],
    base: "./",
    build: {
      rollupOptions: {
        output: {
          // Pisahkan vendor agar cache browser efektif antar-rilis.
          manualChunks: {
            react: ["react", "react-dom"],
            motion: ["framer-motion"],
          },
        },
      },
    },
  };
});
