/*
  Warnings:

  - The primary key for the `Finding` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Finding" (
    "id" TEXT NOT NULL,
    "scanId" TEXT NOT NULL,
    "ruleId" TEXT NOT NULL,
    "ruleName" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "lineNumber" INTEGER NOT NULL,
    "columnStart" INTEGER NOT NULL,
    "columnEnd" INTEGER NOT NULL,
    "maskedValue" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "recommendation" TEXT NOT NULL,

    PRIMARY KEY ("scanId", "id"),
    CONSTRAINT "Finding_scanId_fkey" FOREIGN KEY ("scanId") REFERENCES "Scan" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Finding" ("columnEnd", "columnStart", "description", "filePath", "id", "lineNumber", "maskedValue", "recommendation", "ruleId", "ruleName", "scanId", "severity") SELECT "columnEnd", "columnStart", "description", "filePath", "id", "lineNumber", "maskedValue", "recommendation", "ruleId", "ruleName", "scanId", "severity" FROM "Finding";
DROP TABLE "Finding";
ALTER TABLE "new_Finding" RENAME TO "Finding";
CREATE INDEX "Finding_scanId_idx" ON "Finding"("scanId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
