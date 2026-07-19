export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }

  static notFound(message = "Resource not found") {
    return new ApiError(404, message);
  }

  static badRequest(message = "Invalid request", details?: unknown) {
    return new ApiError(400, message, details);
  }
}
