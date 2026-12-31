import type { Context } from "hono";

/** Hono drops zValidator input types when Context is passed into controller modules. */
export function jsonBody<T>(c: Context): T {
  return c.req.valid("json" as never) as T;
}

export function queryParams<T>(c: Context): T {
  return c.req.valid("query" as never) as T;
}

export function routeParam(c: Context, key: string): string {
  const value = c.req.param(key);
  if (value === undefined) {
    throw new Error(`Missing route param: ${key}`);
  }
  return value;
}