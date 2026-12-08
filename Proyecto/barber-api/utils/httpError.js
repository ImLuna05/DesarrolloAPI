class HttpError extends Error {
  constructor(status, message, details = null) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.statusCode = status;
    if (details) {
      this.details = details;
    }
    Error.captureStackTrace(this, this.constructor);
  }
}

const createHttpError = (status, message, details = null) =>
  new HttpError(status, message, details);

module.exports = {
  HttpError,
  createHttpError,
};