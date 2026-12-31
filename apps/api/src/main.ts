import "reflect-metadata";
import * as fs from "fs";
import * as path from "path";
import * as express from "express";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const httpAdapter = app.getHttpAdapter().getInstance();
  httpAdapter.disable("x-powered-by");

  // OWASP HTTP Security Headers + Lightweight Per-IP Rate Limiter (120 req/min on /api)
  const RATE_WINDOW_MS = 60_000;
  const RATE_MAX_REQ = 120;
  const ipHits = new Map<string, { count: number; resetAt: number }>();

  app.use((req: express.Request, res: express.Response, next: express.NextFunction) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    if (req.path.startsWith("/api")) {
      res.setHeader("Cache-Control", "no-store");
      if (req.method !== "OPTIONS") {
        const ip = req.ip || req.socket.remoteAddress || "unknown";
        const now = Date.now();
        const entry = ipHits.get(ip);
        if (!entry || entry.resetAt <= now) {
          ipHits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
        } else {
          entry.count += 1;
          if (entry.count > RATE_MAX_REQ) {
            const retrySec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
            res.setHeader("Retry-After", String(retrySec));
            return res.status(429).json({
              statusCode: 429,
              error: "Too Many Requests",
              message: `Quá nhiều yêu cầu từ địa chỉ này. Vui lòng thử lại sau ${retrySec} giây.`
            });
          }
        }
      }
    }
    return next();
  });

  const uploadsDir = path.resolve(__dirname, "../../../public/uploads");
  fs.mkdirSync(uploadsDir, { recursive: true });
  app.use("/uploads", express.static(uploadsDir));

  app.setGlobalPrefix("api");
  app.enableCors({
    origin: process.env.WEB_ORIGIN ?? "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true
    })
  );

  await app.listen(process.env.PORT ? Number(process.env.PORT) : 4000);
}

void bootstrap();
