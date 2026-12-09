const jwt = require("jsonwebtoken");
const { jwtSecret, jwtLifetime } = require("../config/env");

const createJWT = ({ payload }) => {
  const token = jwt.sign(payload, jwtSecret, {
    expiresIn: jwtLifetime,
  });
  return token;
};

const verifyToken = (token) => {
  return jwt.verify(token, jwtSecret);
};

module.exports = { createJWT, verifyToken };
