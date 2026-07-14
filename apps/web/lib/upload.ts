import { createWriteStream } from "node:fs";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import yauzl from "yauzl";
import { DEFAULT_IGNORED_DIRECTORIES } from "@sentinel/scanner";

const MAX_ENTRIES = 2_000;
const MAX_FILE_BYTES = 5_000_000;
const MAX_EXTRACTED_BYTES = 100_000_000;

function safeParts(path: string): string[] | null {
  if (
    !path ||
    path.startsWith("/") ||
    path.includes("\\") ||
    path.includes("\0")
  )
    return null;
  const parts = path.split("/").filter(Boolean);
  return parts.some((part) => part === "." || part === "..") ? null : parts;
}

function isSymlink(entry: yauzl.Entry) {
  return ((entry.externalFileAttributes >>> 16) & 0o170000) === 0o120000;
}

export function uploadProjectName(filename: string) {
  return basename(filename).replace(/\.zip$/i, "") || "Uploaded project";
}

export async function extractUpload(buffer: Buffer) {
  const root = await mkdtemp(join(tmpdir(), "sentinel-"));
  let entries = 0;
  let extractedBytes = 0;

  try {
    await new Promise<void>((resolve, reject) => {
      yauzl.fromBuffer(
        buffer,
        { lazyEntries: true, validateEntrySizes: true },
        (error, zip) => {
          if (error || !zip)
            return reject(error ?? new Error("Invalid ZIP file"));
          const fail = (cause: Error) => {
            zip.close();
            reject(cause);
          };
          zip.on("error", fail);
          zip.on("entry", async (entry) => {
            try {
              if (++entries > MAX_ENTRIES)
                throw new Error("Archive has too many files");
              const parts = safeParts(entry.fileName);
              if (!parts || isSymlink(entry))
                throw new Error("Archive contains an unsafe path");
              if (parts.some((part) => DEFAULT_IGNORED_DIRECTORIES.has(part)))
                return zip.readEntry();
              if (entry.fileName.endsWith("/")) {
                await mkdir(join(root, ...parts), { recursive: true });
                return zip.readEntry();
              }
              if (entry.uncompressedSize > MAX_FILE_BYTES)
                throw new Error("Archive contains a file that is too large");
              extractedBytes += entry.uncompressedSize;
              if (extractedBytes > MAX_EXTRACTED_BYTES)
                throw new Error("Archive expands beyond the allowed size");
              const target = join(root, ...parts);
              await mkdir(dirname(target), { recursive: true });
              zip.openReadStream(entry, async (streamError, stream) => {
                if (streamError || !stream)
                  return fail(
                    streamError ?? new Error("Could not read ZIP entry"),
                  );
                try {
                  await pipeline(
                    stream,
                    createWriteStream(target, { flags: "wx" }),
                  );
                  zip.readEntry();
                } catch (writeError) {
                  fail(
                    writeError instanceof Error
                      ? writeError
                      : new Error("Could not extract ZIP entry"),
                  );
                }
              });
            } catch (entryError) {
              fail(
                entryError instanceof Error
                  ? entryError
                  : new Error("Invalid ZIP entry"),
              );
            }
          });
          zip.once("end", resolve);
          zip.readEntry();
        },
      );
    });
    return root;
  } catch (error) {
    await rm(root, { recursive: true, force: true });
    throw error;
  }
}

export async function removeUpload(root: string) {
  await rm(root, { recursive: true, force: true });
}
