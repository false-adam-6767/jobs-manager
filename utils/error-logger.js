const sanitizeBody = (body) => {
  if (!body || typeof body !== "object") return undefined;
  const sanitized = { ...body };
  const sensitiveKeys = ["password", "token", "secret"];
  for (const key of sensitiveKeys) {
    if (key in sanitized) {
      sanitized[key] = "[REDACTED]";
    }
  }
  return sanitized;
};

const logError = (err, req, { code, statusCode, msg }) => {
  const isServerError = statusCode >= 500;

  const logEntry = {
    timestamp: new Date().toISOString(),
    level: isServerError ? "ERROR" : "WARN",
    errorCode: code,
    statusCode,
    method: req.method,
    url: req.originalUrl,
    userId: req.user?.userId || "anonymous",
    clientMsg: msg,
    errorName: err.name,
    rawMessage: err.message,
    origin: err.stack?.split("\n")[1]?.trim(),
  };

  if (isServerError) {
    logEntry.body = sanitizeBody(req.body);
    logEntry.stack = err.stack;
    console.error(JSON.stringify(logEntry));
  } else {
    console.warn(JSON.stringify(logEntry));
  }
};

module.exports = logError;
