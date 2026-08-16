import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { sdk } from "./sdk";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  // HARDCODED: En desarrollo, retornar siempre usuario master_admin
  if (process.env.NODE_ENV === "development") {
    console.log("[DEV] Contexto: Retornando usuario master_admin hardcodeado");
    user = {
      id: 1,
      openId: "dev-master-hardcoded",
      name: "Admin local Medellín",
      email: "admin@localhost.dev",
      loginMethod: "dev-hardcoded",
      role: "master_admin",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    } as User;
  } else {
    // En producción, usar autenticación real
    try {
      user = await sdk.authenticateRequest(opts.req);
    } catch (error) {
      // Authentication is optional for public procedures.
      user = null;
    }
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
