import pg from 'pg';

export async function provisionPostgisForTestDatabase(connectionString) {
  const client = new pg.Client({ connectionString });
  try {
    await client.connect();
    const available = await client.query(
      "SELECT default_version FROM pg_available_extensions WHERE name='postgis'",
    );
    const defaultVersion = String(available.rows[0]?.default_version ?? '');
    if (!defaultVersion.startsWith('3.7.')) {
      throw new Error('Test database administrator must have PostGIS 3.7 available before migrations.');
    }
    await client.query('CREATE EXTENSION IF NOT EXISTS postgis');
    const installed = await client.query(
      "SELECT extversion FROM pg_extension WHERE extname='postgis'",
    );
    const installedVersion = String(installed.rows[0]?.extversion ?? '');
    if (!installedVersion.startsWith('3.7.')) {
      throw new Error('Isolated test database did not install the required PostGIS 3.7 extension.');
    }
    return installedVersion;
  } finally {
    await client.end().catch(() => undefined);
  }
}
