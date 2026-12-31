import { TEST_AUTH_SECRET } from "./auth-secret"
import { getTestDatabaseUrl } from "./database-url"

process.env.DATABASE_URL = getTestDatabaseUrl("integration")
process.env.BETTER_AUTH_SECRET = TEST_AUTH_SECRET
process.env.GOOGLE_CLIENT_ID = "test"
process.env.GOOGLE_CLIENT_SECRET = "test"
