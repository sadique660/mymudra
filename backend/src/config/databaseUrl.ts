import "dotenv/config";

export const getDatabaseUrl = (
  env: NodeJS.ProcessEnv = process.env,
): string => {
  if (env.DATABASE_URL) return requireTls(env.DATABASE_URL);

  const { DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD } = env;
  if (!DB_HOST || !DB_NAME || !DB_USER || DB_PASSWORD === undefined) {
    throw new Error(
      "Set DATABASE_URL or provide DB_HOST, DB_NAME, DB_USER, and DB_PASSWORD.",
    );
  }

  return requireTls(
    `mysql://${encodeURIComponent(DB_USER)}:${encodeURIComponent(DB_PASSWORD)}@${DB_HOST}:${DB_PORT || "3306"}/${encodeURIComponent(DB_NAME)}`,
  );
};

const requireTls = (connectionUrl: string): string => {
  const url = new URL(connectionUrl);
  url.searchParams.set("sslaccept", "strict");
  return url.toString();
};
