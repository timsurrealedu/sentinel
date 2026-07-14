import { NextResponse } from "next/server";
import { db } from "../../../lib/db";

export async function GET() {
  const scans = await db.scan.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(scans);
}
