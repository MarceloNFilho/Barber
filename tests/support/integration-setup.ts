import { getTestDatabaseUrl } from "./database-url"
import { migrate } from "./migrate"

export default function setup() {
  migrate(getTestDatabaseUrl("integration"))
}
