const {
  BadRequestError,
  UnauthenticatedError,
} = require("../errors/custom-api-errors.js");
const { createJWT } = require("../utils/jwt.js");
const User = require("../models/user.js");

const registerUser = async ({ name, email, password } = {}) => {
  const user = await User.create({ name, email, password });
  const token = createJWT({ payload: { userId: user._id } });
  return {
    user: { name: user.name, email: user.email },
    token,
  };
};

const loginUser = async ({ email, password } = {}) => {
  if (!email || !password) {
    throw new BadRequestError(
      "Please provide email and password",
      "MISSING_CREDENTIALS",
    );
  }
  if (typeof email !== "string" || typeof password !== "string") {
    throw new BadRequestError(
      "Invalid request format: email and password must be strings",
      "INVALID_REQUEST_FORMAT",
    );
  }

  const user = await User.findOne({ email });
  if (!user) {
    throw new UnauthenticatedError(
      "Invalid Credentials",
      "INVALID_CREDENTIALS",
    );
  }

  const isPasswordCorrect = await user.comparePassword(password);
  if (!isPasswordCorrect) {
    throw new UnauthenticatedError(
      "Invalid Credentials",
      "INVALID_CREDENTIALS",
    );
  }

  const token = createJWT({ payload: { userId: user._id } });
  return {
    user: { name: user.name, email: user.email },
    token,
  };
};

module.exports = {
  registerUser,
  loginUser,
};
