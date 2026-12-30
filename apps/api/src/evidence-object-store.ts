import { createHash, createHmac } from 'node:crypto';

export interface EvidenceObjectStore {
  getObject(objectKey: string): Promise<Uint8Array>;
  putObject(objectKey: string, bytes: Uint8Array): Promise<void>;
  deleteObject(objectKey: string): Promise<void>;
}

/** Minimal path-style S3 client for the configured evidence store. */
export class S3EvidenceObjectStore implements EvidenceObjectStore {
  constructor(private readonly env: NodeJS.ProcessEnv = process.env) {}

  async getObject(objectKey: string): Promise<Uint8Array> {
    const response = await this.requestObject('GET', objectKey);
    if (!response.ok) throw new Error(`Evidence object retrieval failed (${response.status}).`);
    return new Uint8Array(await response.arrayBuffer());
  }

  async putObject(objectKey:string,bytes:Uint8Array):Promise<void> {
    const response=await this.requestObject('PUT',objectKey,bytes);
    if(!response.ok) throw new Error(`Evidence object upload failed (${response.status}).`);
  }

  async deleteObject(objectKey: string): Promise<void> {
    const response = await this.requestObject('DELETE', objectKey);
    if (!response.ok && response.status !== 404) throw new Error(`Evidence object disposition failed (${response.status}).`);
  }

  private async requestObject(method: 'GET' | 'PUT' | 'DELETE', objectKey: string, body: Uint8Array<ArrayBufferLike> = new Uint8Array()): Promise<Response> {
    const endpoint = new URL(this.env['V5_EVIDENCE_S3_ENDPOINT'] ?? 'http://127.0.0.1:8333');
    const bucket = this.env['V5_EVIDENCE_S3_BUCKET'];
    const accessKey = this.env['V5_EVIDENCE_S3_ACCESS_KEY_ID'];
    const secretKey = this.env['V5_EVIDENCE_S3_SECRET_ACCESS_KEY'];
    const region = this.env['V5_EVIDENCE_S3_REGION'] ?? 'us-east-1';
    if (!bucket || !accessKey || !secretKey || objectKey.startsWith('/') || objectKey.split('/').includes('..')) {
      throw new Error('Evidence object storage is not configured or the object key is invalid.');
    }
    const now = new Date().toISOString().replace(/[:-]|\.\d{3}/g, '');
    const date = now.slice(0, 8);
    const encodedBucket = encodeURIComponent(bucket);
    const encodedKey = objectKey.split('/').map((part) => encodeURIComponent(part)).join('/');
    const uri = `${endpoint.pathname.replace(/\/$/, '')}/${encodedBucket}/${encodedKey}`;
    const url = new URL(uri, endpoint);
    const payloadHash = createHash('sha256').update(body).digest('hex');
    const signedHeaders = 'host;x-amz-content-sha256;x-amz-date';
    const canonicalHeaders = `host:${url.host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${now}\n`;
    const canonicalRequest = [method, url.pathname, '', canonicalHeaders, signedHeaders, payloadHash].join('\n');
    const scope = `${date}/${region}/s3/aws4_request`;
    const requestHash = createHash('sha256').update(canonicalRequest).digest('hex');
    const stringToSign = `AWS4-HMAC-SHA256\n${now}\n${scope}\n${requestHash}`;
    const hmac = (key: Uint8Array | string, data: string) => createHmac('sha256', key).update(data).digest();
    const signingKey = hmac(hmac(hmac(hmac(`AWS4${secretKey}`, date), region), 's3'), 'aws4_request');
    const signature = createHmac('sha256', signingKey).update(stringToSign).digest('hex');
    return fetch(url, { method, ...(method==='PUT'?{body:Buffer.from(body)}:{}), signal: AbortSignal.timeout(15_000), headers: {
      'x-amz-date': now, 'x-amz-content-sha256': payloadHash,
      authorization: `AWS4-HMAC-SHA256 Credential=${accessKey}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
    } });
  }
}
