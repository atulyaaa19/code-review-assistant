-- CreateTable
CREATE TABLE "Review" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectName" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "tags" JSONB NOT NULL,
    "filePaths" JSONB NOT NULL,
    "summary" TEXT NOT NULL,
    "scores" JSONB NOT NULL,
    "suggestions" JSONB NOT NULL,
    "rawReport" JSONB NOT NULL
);
