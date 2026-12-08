export interface Wp43PostgresDockerSpec {
  args: string[];
  environment: Record<string, string>;
}

export function wp43PostgresDockerSpec(input: {
  containerName: string;
  port: number;
  adminRole: string;
  adminPassword: string;
}): Wp43PostgresDockerSpec;
