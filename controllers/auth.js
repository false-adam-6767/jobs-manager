const { StatusCodes } = require("http-status-codes");
const { registerUser, loginUser } = require("../services/auth-service.js");

const register = async (req, res) => {
  const result = await registerUser(req.body || {});
  res.status(StatusCodes.CREATED).json(result);
};

const login = async (req, res) => {
  const result = await loginUser(req.body || {});
  res.status(StatusCodes.OK).json(result);
};

module.exports = {
  register,
  login,
};
