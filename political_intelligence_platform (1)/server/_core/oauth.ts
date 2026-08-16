import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import type { Express, Request, Response } from "express";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { sdk } from "./sdk";

function getQueryParam(req: Request, key: string): string | undefined {
  const value = req.query[key];
  return typeof value === "string" ? value : undefined;
}

export function registerOAuthRoutes(app: Express) {
  // En desarrollo, crear ruta de login simulado sin OAuth externo
  if (process.env.NODE_ENV === "development") {
    app.get("/api/dev/login", async (req: Request, res: Response) => {
      try {
        const dummyOpenId = "dev-user-" + Date.now();
        const dummyEmail = "dev@localhost.local";
        const dummyName = "Dev User (Master Admin)";

        // Crear usuario en BD con rol master_admin
        await db.upsertUser({
          openId: dummyOpenId,
          name: dummyName,
          email: dummyEmail,
          loginMethod: "dev-local",
          lastSignedIn: new Date(),
          role: "master_admin",
        });

        // Crear sesión local
        const sessionToken = await sdk.createSessionToken(dummyOpenId, {
          name: dummyName,
          expiresInMs: ONE_YEAR_MS,
        });

        const cookieOptions = getSessionCookieOptions(req);
        res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });

        console.log("[DEV] Login simulado exitoso:", dummyOpenId);
        res.redirect(302, "/");
      } catch (error) {
        console.error("[DEV] Login simulado falló:", error);
        res.status(500).json({ error: "Dev login failed" });
      }
    });
  }

  app.get("/api/oauth/callback", async (req: Request, res: Response) => {
    const code = getQueryParam(req, "code");
    const state = getQueryParam(req, "state");

    if (!code || !state) {
      res.status(400).json({ error: "code and state are required" });
      return;
    }

    try {
      const tokenResponse = await sdk.exchangeCodeForToken(code, state);
      const userInfo = await sdk.getUserInfo(tokenResponse.accessToken);

      if (!userInfo.openId) {
        res.status(400).json({ error: "openId missing from user info" });
        return;
      }

      await db.upsertUser({
        openId: userInfo.openId,
        name: userInfo.name || null,
        email: userInfo.email ?? null,
        loginMethod: userInfo.loginMethod ?? userInfo.platform ?? null,
        lastSignedIn: new Date(),
      });

      const sessionToken = await sdk.createSessionToken(userInfo.openId, {
        name: userInfo.name || "",
        expiresInMs: ONE_YEAR_MS,
      });

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });

      res.redirect(302, "/");
    } catch (error) {
      console.error("[OAuth] Callback failed", error);
      // HARDCODED: En desarrollo, redirigir a /admin en lugar de mostrar error
      if (process.env.NODE_ENV === "development") {
        console.log("[DEV] Redirigiendo a /admin debido a error de OAuth");
        res.redirect(302, "/admin");
      } else {
        res.status(500).json({ error: "OAuth callback failed" });
      }
    }
  });
}
