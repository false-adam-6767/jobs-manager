const { StatusCodes } = require("http-status-codes");

const errorMappers = [
  {
    match: (err) =>
      err instanceof SyntaxError && err.status === 400 && "body" in err,
    handle: () => ({
      code: "INVALID_JSON",
      statusCode: StatusCodes.BAD_REQUEST,
      msg: "Invalid JSON payload",
    }),
  },
  {
    match: (err) => err.type === "entity.too.large",
    handle: () => ({
      code: "PAYLOAD_TOO_LARGE",
      statusCode: StatusCodes.REQUEST_TOO_LONG,
      msg: "Payload too large",
    }),
  },
  {
    match: (err) => err.name === "ValidationError",
    handle: (err) => ({
      code: "SCHEMA_VALIDATION_FAILED",
      statusCode: StatusCodes.BAD_REQUEST,
      msg: Object.values(err.errors)
        .map((item) => item.message)
        .join(", "),
    }),
  },
  {
    match: (err) => err.code === 11000,
    handle: (err) => {
      const field = Object.keys(err.keyValue || {})[0] || "field";
      return {
        code: "DUPLICATE_KEY",
        statusCode: StatusCodes.BAD_REQUEST,
        msg: `Duplicate value entered for ${field} field, please choose another value`,
      };
    },
  },
  {
    match: (err) => err.name === "CastError",
    handle: (err) => {
      if (err.path === "_id") {
        return {
          code: "INVALID_RESOURCE_ID",
          statusCode: StatusCodes.NOT_FOUND,
          msg: `No item found with id: ${err.value}`,
        };
      }
      return {
        code: "INVALID_FIELD_TYPE",
        statusCode: StatusCodes.BAD_REQUEST,
        msg: `Invalid value provided for ${err.path}`,
      };
    },
  },
];

const mapError = (err) => {
  const matchedMapper = errorMappers.find((mapper) => mapper.match(err));

  if (matchedMapper) {
    return matchedMapper.handle(err);
  }

  if (err.statusCode && err.statusCode < 500) {
    return {
      code: err.errorCode || err.name.toUpperCase(),
      statusCode: err.statusCode,
      msg: err.message,
    };
  }

  return {
    code: "INTERNAL_SERVER_ERROR",
    statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
    msg: "Something went wrong, try again later",
  };
};

module.exports = mapError;
