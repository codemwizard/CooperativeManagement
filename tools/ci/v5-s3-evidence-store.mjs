import { createHash, createHmac } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validateV5EvidenceEntries } from './v5-evidence-policy.mjs';
import path from 'node:path';

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

function encodePathSegment(value) {
  return encodeURIComponent(value).replace(/[!'()*]/g, (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`);
}

function hmac(key, value, encoding) {
  return createHmac('sha256', key).update(value, 'utf8').digest(encoding);
}

function resolveConfig(env = process.env) {
  const endpoint = new URL(env.V5_EVIDENCE_S3_ENDPOINT ?? 'http://127.0.0.1:8333');
  if (!['http:', 'https:'].includes(endpoint.protocol)) throw new Error('V5_EVIDENCE_S3_ENDPOINT must use HTTP or HTTPS.');
  const bucket = env.V5_EVIDENCE_S3_BUCKET ?? 'symphony-v5-candidate-evidence';
  const accessKeyId = env.V5_EVIDENCE_S3_ACCESS_KEY_ID;
  const secretAccessKey = env.V5_EVIDENCE_S3_SECRET_ACCESS_KEY;
  if (!/^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/.test(bucket)) throw new Error('V5_EVIDENCE_S3_BUCKET is not a valid S3 bucket name.');
  if (!accessKeyId || !secretAccessKey) throw new Error('Set V5_EVIDENCE_S3_ACCESS_KEY_ID and V5_EVIDENCE_S3_SECRET_ACCESS_KEY for the development store.');
  return { endpoint, bucket, accessKeyId, secretAccessKey, region: env.V5_EVIDENCE_S3_REGION ?? 'us-east-1' };
}

function signedHeaders(method, objectKey, body, config, now = new Date()) {
  const dateTime = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const date = dateTime.slice(0, 8);
  const payloadHash = sha256(body);
  const keyPath = objectKey.split('/').map(encodePathSegment).join('/');
  const canonicalUri = `${config.endpoint.pathname.replace(/\/$/, '')}/${encodePathSegment(config.bucket)}${keyPath ? `/${keyPath}` : ''}`;
  const url = new URL(canonicalUri, config.endpoint);
  const host = url.host;
  const headers = {
    host,
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': dateTime,
  };
  const signedHeaderNames = Object.keys(headers).sort();
  const canonicalHeaders = signedHeaderNames.map((name) => `${name}:${headers[name].trim()}\n`).join('');
  const canonicalRequest = [method, url.pathname, '', canonicalHeaders, signedHeaderNames.join(';'), payloadHash].join('\n');
  const scope = `${date}/${config.region}/s3/aws4_request`;
  const stringToSign = ['AWS4-HMAC-SHA256', dateTime, scope, sha256(Buffer.from(canonicalRequest))].join('\n');
  const dateKey = hmac(`AWS4${config.secretAccessKey}`, date);
  const regionKey = hmac(dateKey, config.region);
  const serviceKey = hmac(regionKey, 's3');
  const signingKey = hmac(serviceKey, 'aws4_request');
  const signature = hmac(signingKey, stringToSign, 'hex');
  headers.authorization = `AWS4-HMAC-SHA256 Credential=${config.accessKeyId}/${scope}, SignedHeaders=${signedHeaderNames.join(';')}, Signature=${signature}`;
  return { url, headers };
}

async function request(method, key, body, config, { allowStatuses = [] } = {}) {
  const signed = signedHeaders(method, key, body, config);
  const response = await fetch(signed.url, { method, headers: signed.headers, signal: AbortSignal.timeout(15000), ...(method === 'PUT' ? { body } : {}) });
  if (!response.ok && !allowStatuses.includes(response.status)) {
    const detail = (await response.text()).slice(0, 800).replace(/<SecretAccessKey>[^<]*<\/SecretAccessKey>/gi, '<SecretAccessKey>[redacted]</SecretAccessKey>');
    throw new Error(`SeaweedFS S3 ${method} failed (${response.status}): ${detail || response.statusText}`);
  }
  return response;
}

export async function uploadAndVerifyEvidence({ filePath, objectKey, root = process.cwd(), env = process.env } = {}) {
  if (!filePath || !objectKey || objectKey.startsWith('/') || objectKey.split('/').includes('..')) throw new Error('A file path and safe relative object key are required.');
  const config = resolveConfig(env);
  const bytes = readFileSync(path.resolve(root, filePath));
  const digest = sha256(bytes);
  const manifest = Buffer.from(`${JSON.stringify({ schema_version: 1, bucket: config.bucket, object_key: objectKey, bytes: bytes.length, sha256: digest })}\n`);
  validateV5EvidenceEntries([{ path: objectKey, bytes }, { path: `${objectKey}.sha256.json`, bytes: manifest }]);
  await request('PUT', objectKey, bytes, config);
  await request('PUT', `${objectKey}.sha256.json`, manifest, config);
  const retrieved = Buffer.from(await (await request('GET', objectKey, Buffer.alloc(0), config)).arrayBuffer());
  const retrievedManifest = Buffer.from(await (await request('GET', `${objectKey}.sha256.json`, Buffer.alloc(0), config)).arrayBuffer());
  if (sha256(retrieved) !== digest) throw new Error(`Retrieved evidence digest mismatch for ${objectKey}.`);
  if (!retrievedManifest.equals(manifest)) throw new Error(`Retrieved evidence manifest mismatch for ${objectKey}.`);
  return { bucket: config.bucket, object_key: objectKey, bytes: bytes.length, sha256: digest, retrieved_and_verified: true };
}

export async function verifyDevelopmentEvidenceStore(env = process.env) {
  const config = resolveConfig(env);
  await request('HEAD', '', Buffer.alloc(0), config);
  return { provider: 'SeaweedFS', bucket: config.bucket, endpoint: config.endpoint.origin, reachable: true };
}

export async function initializeDevelopmentBuckets(env = process.env) {
  const config = resolveConfig(env);
  const buckets = [config.bucket, 'symphony-v5-accepted-evidence'];
  for (const bucket of new Set(buckets)) {
    const bucketConfig = { ...config, bucket };
    const head = await request('HEAD', '', Buffer.alloc(0), bucketConfig, { allowStatuses: [404] });
    if (head.status === 404) await request('PUT', '', Buffer.alloc(0), bucketConfig);
  }
  return { provider: 'SeaweedFS', buckets: [...new Set(buckets)], created_or_verified: true };
}

export async function retrieveAndVerifyEvidence({ objectKey, outputPath, root = process.cwd(), env = process.env } = {}) {
  if (!objectKey || !outputPath || objectKey.startsWith('/') || objectKey.split('/').includes('..')) throw new Error('A safe object key and output path are required.');
  const config = resolveConfig(env);
  const retrieved = Buffer.from(await (await request('GET', objectKey, Buffer.alloc(0), config)).arrayBuffer());
  const manifestBytes = Buffer.from(await (await request('GET', `${objectKey}.sha256.json`, Buffer.alloc(0), config)).arrayBuffer());
  const manifest = JSON.parse(manifestBytes.toString('utf8'));
  if (manifest.bucket !== config.bucket || manifest.object_key !== objectKey || manifest.bytes !== retrieved.length || manifest.sha256 !== sha256(retrieved)) {
    throw new Error(`Evidence manifest verification failed for ${objectKey}.`);
  }
  const destination = path.resolve(root, outputPath);
  mkdirSync(path.dirname(destination), { recursive: true });
  writeFileSync(destination, retrieved);
  return { bucket: config.bucket, object_key: objectKey, output_path: path.relative(root, destination), bytes: retrieved.length, sha256: manifest.sha256, verified: true };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [operation, first, second] = process.argv.slice(2);
  const action = operation === 'init'
    ? initializeDevelopmentBuckets()
    : operation === 'check'
      ? verifyDevelopmentEvidenceStore()
    : operation === 'put'
    ? uploadAndVerifyEvidence({ filePath: first, objectKey: second })
    : operation === 'get'
      ? retrieveAndVerifyEvidence({ objectKey: first, outputPath: second })
      : Promise.reject(new Error('Usage: node tools/ci/v5-s3-evidence-store.mjs check | init | put <file> <object-key> | get <object-key> <output-file>'));
  action.then((result) => console.log(JSON.stringify(result))).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
