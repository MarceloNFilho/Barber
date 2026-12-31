const LOCAL_HOSTS = ["127.0.0.1", "localhost"]

export function getTestDatabaseUrl(databaseName: string) {
  const url = new URL(
    process.env.TEST_DATABASE_URL ??
      "postgresql://postgres:postgres@127.0.0.1:55433",
  )
  if (!LOCAL_HOSTS.includes(url.hostname)) {
    throw new Error("Tests only run against a local database.")
  }
  url.pathname = `/barber_${databaseName}`
  return url.toString()
}
