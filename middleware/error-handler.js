const mapError = require("../utils/error-mapper.js");
const logError = require("../utils/error-logger.js");

const errorHandlerMiddleware = (err, req, res, next) => {
  const mappedError = mapError(err);

  logError(err, req, mappedError);

  return res.status(mappedError.statusCode).json({ msg: mappedError.msg });
};

module.exports = errorHandlerMiddleware;
