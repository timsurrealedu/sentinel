import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { resolve } from "node:path";
import { PrismaClient } from "../../../generated/prisma/client";

const globalForDb = globalThis as unknown as { db?: PrismaClient };
const databaseUrl =
  process.env.DATABASE_URL ??
  `file:${resolve(process.cwd(), "../../prisma/dev.db")}`;

export const db =
  globalForDb.db ??
  new PrismaClient({
    adapter: new PrismaBetterSqlite3({
      url: databaseUrl,
    }),
  });

if (process.env.NODE_ENV !== "production") globalForDb.db = db;
