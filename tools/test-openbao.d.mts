export interface TestOpenBao {
  address: string;
  token: string;
  environment: Record<string, string>;
  stop(): Promise<void>;
}

export function configuredTestOpenBao(environment?: NodeJS.ProcessEnv): TestOpenBao | undefined;
export function configuredDomainUnitTestOpenBao(environment?: NodeJS.ProcessEnv): TestOpenBao | undefined;
export function resolveTestOpenBaoBinary(
  environment?: NodeJS.ProcessEnv,
  platform?: NodeJS.Platform,
  fileExists?: (path: string) => boolean,
): string;
export function startTestOpenBao(): Promise<TestOpenBao>;
