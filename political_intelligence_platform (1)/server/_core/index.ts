import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function runDevSeeding() {
  if (process.env.NODE_ENV !== 'development') return;
  
  try {
    const { getDb } = await import('../db');
    const { parties } = await import('../../drizzle/schema');
    const { nanoid } = await import('nanoid');
    
    const db = await getDb();
    if (!db) {
      console.log('[DEV] Seeding skipped: database not available');
      return;
    }

    const COLOMBIAN_PARTIES = [
      { name: 'Pacto Histórico', acronym: 'PH', color: '#E74C3C', description: 'Coalición política de izquierda progresista', foundedYear: 2021 },
      { name: 'Centro Democrático', acronym: 'CD', color: '#3498DB', description: 'Partido político conservador de derecha', foundedYear: 2013 },
      { name: 'Partido Liberal Colombiano', acronym: 'PLC', color: '#E74C3C', description: 'Partido político liberal tradicional', foundedYear: 1848 },
      { name: 'Partido Conservador Colombiano', acronym: 'PCC', color: '#2E86AB', description: 'Partido político conservador tradicional', foundedYear: 1849 },
      { name: 'Alianza Verde', acronym: 'AV', color: '#27AE60', description: 'Partido político ambiental y progresista', foundedYear: 2010 },
      { name: 'Cambio Radical', acronym: 'CR', color: '#F39C12', description: 'Partido político de centro-derecha', foundedYear: 1998 },
      { name: 'Partido de la U', acronym: 'PdU', color: '#8E44AD', description: 'Partido político de centro', foundedYear: 2002 },
      { name: 'Nuevo Liberalismo', acronym: 'NL', color: '#C0392B', description: 'Partido político liberal', foundedYear: 1979 },
      { name: 'Dignidad y Compromiso', acronym: 'DyC', color: '#16A085', description: 'Movimiento político social', foundedYear: 2018 },
    ];

    for (const party of COLOMBIAN_PARTIES) {
      const id = nanoid(36);
      try {
        await db.insert(parties).values({
          id,
          name: party.name,
          acronym: party.acronym,
          color: party.color,
          description: party.description,
          foundedYear: party.foundedYear,
        });
      } catch (e) {
        // Ignorar errores de duplicados
      }
    }
    console.log('[DEV] Seeding de partidos colombianos completado');
  } catch (error) {
    console.error('[DEV] Error en seeding:', error);
  }
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  registerStorageProxy(app);
  registerOAuthRoutes(app);
  
  // Ejecutar seeding automático en desarrollo
  await runDevSeeding();
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
