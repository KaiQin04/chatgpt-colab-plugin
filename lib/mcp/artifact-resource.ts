/** Resolve private file references through the authenticated MCP connection. */
import type { SpikeEnv } from "../platform/config.ts";
import { boundedStep } from "../platform/deadline.ts";
import { base64, dispatchIdentity, SpikeError } from "../platform/security.ts";
import { Store } from "../platform/store.ts";
import { artifactFileReference, matchesArtifact } from "../notebook/artifact-object.ts";
import { ArtifactStore } from "../notebook/artifact-store.ts";

const ARTIFACT_URI = /^mcp-file:\/\/colab-spike\/([a-f0-9-]{36})\/([a-f0-9-]{36})\/[^/?#]+$/;

export async function readArtifactResource(request: Request, env: SpikeEnv, uri: unknown) {
  const match = typeof uri === "string" && ARTIFACT_URI.exec(uri);
  if (!match) throw new SpikeError("resource_not_found", "download", 404);
  const [, notebookId, artifactId] = match;
  const identity = dispatchIdentity(request.headers);
  await boundedStep("artifactOwner", 2000, request.signal, () => new Store(env).owner(identity));
  const store = new ArtifactStore(env, identity.userId);
  const row = await boundedStep("artifactRead", 2000, request.signal,
    () => store.downloadableArtifact(artifactId, Date.now(), notebookId));
  const file = artifactFileReference(row);
  if (file.uri !== uri) throw new SpikeError("resource_not_found", "download", 404);
  const bucket = env.BUCKET;
  if (!bucket) throw new SpikeError("artifact_bucket_missing", "download", 503);
  const object = await boundedStep("artifactObject", 5000, request.signal, () => bucket.get(row.object_key));
  if (!object || !matchesArtifact(object, row)) {
    await object?.body.cancel();
    throw new SpikeError("artifact_storage_readback_mismatch", "download", 502);
  }
  return { file, body: object.body };
}

/** Stream a binary MCP resource inside its JSON envelope, retaining at most two bytes between chunks. */
export function streamResourceBlob(body: ReadableStream<Uint8Array>, envelope: string) {
  const [prefix, suffix] = envelope.split('"blob":""');
  const encoder = new TextEncoder();
  let remainder = new Uint8Array(0);
  return body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode(`${prefix}"blob":"`));
    },
    transform(chunk, controller) {
      const bytes = new Uint8Array(remainder.length + chunk.length);
      bytes.set(remainder);
      bytes.set(chunk, remainder.length);
      const end = bytes.length - bytes.length % 3;
      if (end) controller.enqueue(encoder.encode(base64(bytes.subarray(0, end))));
      remainder = bytes.slice(end);
    },
    flush(controller) {
      controller.enqueue(encoder.encode(`${base64(remainder)}"${suffix}`));
    },
  }));
}
