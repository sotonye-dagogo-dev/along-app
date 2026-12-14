/**
 * Prisma Configuration (Prisma 7+) for the auth service.
 *
 * The service owns a copy of the root schema. The generator writes to
 * `app/generated/prisma`, which the `@/app/generated/*` alias resolves to.
 */
import "dotenv/config";
import { defineConfig } from "prisma/config";

const datasourceUrl =
    process.env.DIRECT_URL ||
    process.env.DATABASE_URL ||
    process.env.DIRECT_LOCAL_DB ||
    process.env.LOCAL_DB ||
    "postgresql://";

export default defineConfig({
    schema: "prisma/schema.prisma",
    migrations: {
        path: "prisma/migrations",
    },
    datasource: {
        url: datasourceUrl,
    },
});
