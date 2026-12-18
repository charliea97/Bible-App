import "server-only";
import { unstable_rethrow } from "next/navigation";
import { asBibleError } from "./bible";
import { UnauthorizedError } from "./auth";

export function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

/** Map thrown errors to safe JSON responses (never leaks internals). */
export function handleError(e: unknown) {
  unstable_rethrow(e); // let Next.js control-flow errors (prerender bailout, redirect, notFound) through
  if (e instanceof UnauthorizedError) return jsonError("Please sign in.", 401);
  const bible = asBibleError(e);
  if (bible) {
    console.error((e as Error).message);
    return jsonError("Scripture is momentarily unavailable. Please try again.", bible.status === 404 ? 404 : 502);
  }
  console.error(e);
  return jsonError("Something went wrong.", 500);
}
