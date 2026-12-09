const { verifyToken } = require("../utils/jwt.js");
const { UnauthenticatedError } = require("../errors/custom-api-errors.js");

const authenticateUser = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new UnauthenticatedError(
      "Authentication invalid",
      "INVALID_AUTH_HEADER",
    );
  }
  const token = authHeader.split(" ")[1];
  try {
    const payload = verifyToken(token);
    req.user = { userId: payload.userId };
    next();
  } catch (error) {
    throw new UnauthenticatedError("Authentication invalid", "INVALID_TOKEN");
  }
};

module.exports = authenticateUser;
