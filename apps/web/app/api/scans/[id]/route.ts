import { NextResponse } from "next/server";
import { db } from "../../../../lib/db";

type Context = { params: Promise<{ id: string }> };

export async function GET(_: Request, { params }: Context) {
  const scan = await db.scan.findUnique({
    where: { id: (await params).id },
    include: { findings: true },
  });
  return scan
    ? NextResponse.json(scan)
    : NextResponse.json({ error: "Scan not found" }, { status: 404 });
}

export async function DELETE(_: Request, { params }: Context) {
  const { id } = await params;
  const existing = await db.scan.findUnique({ where: { id } });
  if (!existing)
    return NextResponse.json({ error: "Scan not found" }, { status: 404 });

  await db.scan.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
}
