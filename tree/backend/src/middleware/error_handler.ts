import type { ErrorRequestHandler, RequestHandler } from "express";
import { AppError } from "../utils/errors.js";

export const not_found_handler: RequestHandler = (_req, res) => {
  res.status(404).json({ error: { code: "not_found", message: "This route does not exist." } });
};

export const error_handler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message, fields: err.fields } });
    return;
  }
  if (err && typeof err === "object" && "type" in err && (err as { type: string }).type === "entity.parse.failed") {
    res.status(400).json({ error: { code: "bad_json", message: "The request body is not valid JSON." } });
    return;
  }
  if (err instanceof Error && /UNIQUE constraint failed/.test(err.message)) {
    res.status(409).json({ error: { code: "conflict", message: "This value already exists." } });
    return;
  }
  console.error("unhandled error:", err instanceof Error ? err.message : "unknown");
  res.status(500).json({ error: { code: "server_error", message: "Something went wrong on the server. Try again later." } });
};
