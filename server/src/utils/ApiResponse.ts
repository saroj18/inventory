export class ApiResponse<T> {
  public readonly success = true;

  constructor(
    public readonly message: string,
    public readonly statusCode: number,
    public readonly data?: T,
    public readonly meta?: Record<string, unknown>,
  ) {}

  public toJSON(): Record<string, unknown> {
    return {
      success: this.success,
      message: this.message,
      statusCode: this.statusCode,
      data: this.data ?? null,
      ...(this.meta ? { meta: this.meta } : {}),
    };
  }
}
