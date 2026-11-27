export class AppError extends Error {
  status: number;
  code: string;
  fields?: Record<string, string>;

  constructor(status: number, code: string, message: string, fields?: Record<string, string>) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export const not_found = (what: string) => new AppError(404, "not_found", `${what} was not found.`);
export const forbidden = () => new AppError(403, "forbidden", "Your role cannot do this action.");
export const unauthorized = () => new AppError(401, "unauthorized", "Log in to continue.");
export const conflict = (message: string, fields?: Record<string, string>) =>
  new AppError(409, "conflict", message, fields);
