const IMAGE = 'postgres:18.0-alpine';

export function wp43PostgresDockerSpec({ containerName, port, adminRole, adminPassword }) {
  if (!/^codex-wp4-3-[0-9a-f]{12}$/.test(containerName ?? '')) {
    throw new Error('WP4.3 PostgreSQL container name is not an owned generated name.');
  }
  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error('WP4.3 PostgreSQL host port is invalid.');
  }
  if (!adminRole || !adminPassword) {
    throw new Error('WP4.3 PostgreSQL administrator credentials are required.');
  }

  return {
    args: [
      'run', '--detach', '--rm', '--name', containerName,
      '--publish', `127.0.0.1:${port}:5432`,
      '--env', 'POSTGRES_USER',
      '--env', 'POSTGRES_PASSWORD',
      '--env', 'POSTGRES_DB',
      '--env', 'POSTGRES_INITDB_ARGS',
      IMAGE,
    ],
    environment: {
      POSTGRES_USER: adminRole,
      POSTGRES_PASSWORD: adminPassword,
      POSTGRES_DB: 'postgres',
      POSTGRES_INITDB_ARGS: '--encoding=UTF8 --locale=C',
    },
  };
}
