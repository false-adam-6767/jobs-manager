const { StatusCodes } = require("http-status-codes");

class CustomAPIError extends Error {
  constructor(message, statusCode, errorCode) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
  }
}

class NotFoundError extends CustomAPIError {
  constructor(message = "Not Found", errorCode = "NOT_FOUND") {
    super(message, StatusCodes.NOT_FOUND, errorCode);
  }
}

class BadRequestError extends CustomAPIError {
  constructor(message = "Bad Request", errorCode = "BAD_REQUEST") {
    super(message, StatusCodes.BAD_REQUEST, errorCode);
  }
}

class UnauthenticatedError extends CustomAPIError {
  constructor(message = "Unauthenticated", errorCode = "UNAUTHENTICATED") {
    super(message, StatusCodes.UNAUTHORIZED, errorCode);
  }
}

module.exports = {
  CustomAPIError,
  NotFoundError,
  BadRequestError,
  UnauthenticatedError,
};
