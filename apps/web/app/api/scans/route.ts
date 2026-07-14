import { NextResponse } from "next/server";
import { scanDirectory } from "@sentinel/scanner";
import { db } from "../../../lib/db";
import { saveScan } from "../../../lib/scans";
import {
  extractUpload,
  removeUpload,
  uploadProjectName,
} from "../../../lib/upload";

export const runtime = "nodejs";

const MAX_UPLOAD_BYTES = 20_000_000;

export async function GET() {
  const scans = await db.scan.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(scans);
}

export async function POST(request: Request) {
  const form = await request.formData();
  const upload = form.get("file");
  if (!(upload instanceof File))
    return NextResponse.json({ error: "Choose a ZIP file" }, { status: 400 });
  if (!upload.name.toLowerCase().endsWith(".zip"))
    return NextResponse.json(
      { error: "Only .zip files are accepted" },
      { status: 400 },
    );
  if (!upload.size || upload.size > MAX_UPLOAD_BYTES)
    return NextResponse.json(
      { error: "ZIP files must be 20 MB or smaller" },
      { status: 400 },
    );

  let root: string | undefined;
  try {
    root = await extractUpload(Buffer.from(await upload.arrayBuffer()));
    const result = await scanDirectory(root);
    const scan = await saveScan(uploadProjectName(upload.name), result);
    return NextResponse.json(scan, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Could not scan upload",
      },
      { status: 400 },
    );
  } finally {
    if (root) await removeUpload(root);
  }
}
