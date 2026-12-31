export class LandingApiError extends Error {
  readonly status: number;
  readonly path: string;

  constructor(status: number, path: string) {
    super(`Landing API ${path} failed: ${status}`);
    this.name = "LandingApiError";
    this.status = status;
    this.path = path;
  }
}

export function isLandingApiNotFound(error: unknown): boolean {
  return error instanceof LandingApiError && error.status === 404;
}