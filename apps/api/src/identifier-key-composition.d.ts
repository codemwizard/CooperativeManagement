import { OpenBaoIdentifierKeyProvider } from '@symphony/domain';
import { PostgresIdentifierRepository } from '@symphony/db';
import type { Pool } from 'pg';
export declare function createIdentifierRepositoryFromEnvironment(pool: Pool, environment: NodeJS.ProcessEnv, fetchImpl?: typeof fetch): {
    readonly repository: PostgresIdentifierRepository;
    readonly provider: OpenBaoIdentifierKeyProvider;
};
export declare function checkOpenBaoIdentifierKeys(provider: OpenBaoIdentifierKeyProvider): Promise<boolean>;
//# sourceMappingURL=identifier-key-composition.d.ts.map