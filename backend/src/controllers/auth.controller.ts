import type { RequestHandler } from "express";
import type { ApiResponse } from "../types/api.types.js";
import AppError from "../errors/AppError.js";
import bcrypt from "bcrypt";
import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import cfg from "../config/config.js";

interface AuthUserResponseBody {
  id: string;
  username: string;
  email: string;
}

const registerUser: RequestHandler<
  unknown,
  ApiResponse<AuthUserResponseBody>,
  unknown
> = async (req, res) => {
  if (
    typeof req.body !== "object" ||
    req.body === null ||
    Array.isArray(req.body)
  ) {
    throw new AppError(
      "Request body must be a JSON object",
      400,
      "INVALID_BODY",
    );
  }
  const rawUsername = "username" in req.body ? req.body.username : undefined;
  const rawEmail = "email" in req.body ? req.body.email : undefined;
  const password = "password" in req.body ? req.body.password : undefined;

  if (typeof rawUsername !== "string") {
    throw new AppError(
      "Username must be a string",
      400,
      "INVALID_USERNAME_TYPE",
    );
  }
  const username = rawUsername.trim();
  if (!username) {
    throw new AppError("Username Cannot be empty", 400, "USERNAME_EMPTY");
  }
  if (username.length < 3 || username.length > 20) {
    throw new AppError(
      "Username must be between 3 and 20 characters",
      400,
      "INVALID_USERNAME_LENGTH",
    );
  }
  if (!/^[a-z][a-z0-9_]*$/.test(username)) {
    throw new AppError(
      "Username must start with a lowercase letter and contain only lowercase letters, numbers, or underscores",
      400,
      "INVALID_USERNAME_FORMAT",
    );
  }

  if (typeof rawEmail !== "string") {
    throw new AppError("Email must be a string", 400, "INVALID_EMAIL_TYPE");
  }
  const email = rawEmail.trim().toLowerCase();
  if (!email) {
    throw new AppError("Email cannot be empty", 400, "EMAIL_EMPTY");
  }
  if (email.length < 5 || email.length > 254) {
    throw new AppError(
      "Email must be between 5 and 254 characters",
      400,
      "INVALID_EMAIL_LENGTH",
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError("Invalid email format", 400, "INVALID_EMAIL_FORMAT");
  }

  if (typeof password !== "string") {
    throw new AppError(
      "Password must be a string",
      400,
      "INVALID_PASSWORD_TYPE",
    );
  }
  if (!password) {
    throw new AppError("Password cannot be empty", 400, "PASSWORD_EMPTY");
  }
  if (password.length < 8 || password.length > 72) {
    throw new AppError(
      "Password must be between 8 and 72 characters",
      400,
      "INVALID_PASSWORD_LENGTH",
    );
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await User.create({
    username,
    email,
    password: hashedPassword,
  });

  return res.status(200).json({
    success: true,
    data: {
      id: newUser._id.toString(),
      username: newUser.username,
      email: newUser.email,
    },
    message: "User registered successfully",
  });
};

const loginUser: RequestHandler<
  unknown,
  ApiResponse<AuthUserResponseBody>,
  unknown
> = async (req, res) => {
  if (
    typeof req.body !== "object" ||
    req.body === null ||
    Array.isArray(req.body)
  ) {
    throw new AppError(
      "Request body must be a JSON object",
      400,
      "INVALID_BODY",
    );
  }

  const rawUsername = "username" in req.body ? req.body.username : undefined;
  const rawEmail = "email" in req.body ? req.body.email : undefined;
  const password = "password" in req.body ? req.body.password : undefined;

  const rawIdentifier = rawUsername ?? rawEmail;

  if (typeof rawIdentifier !== "string") {
    throw new AppError(
      "Username or Email is required",
      400,
      "MISSING_IDENTIFIER",
    );
  }

  const identifier = rawIdentifier.trim().toLowerCase();
  if (!identifier || identifier.length > 254) {
    throw new AppError("Invalid username or email", 400, "INVALID_IDENTIFIER");
  }

  if (typeof password !== "string" || !password || password.length > 72) {
    throw new AppError("Invalid Credentials", 400, "INVALID_CREDENTIALS");
  }

  const user = await User.findOne(
    identifier.includes("@") ? { email: identifier } : { username: identifier },
  ).select("+password");

  if (user === null) {
    throw new AppError("Invalid Credentials", 400, "INVALID_CREDENTIALS");
  }

  const isPassword = await bcrypt.compare(password, user.password);

  if (!isPassword) {
    throw new AppError("Invalid Credentials", 400, "INVALID_CREDENTIALS");
  }

  const accessToken = jwt.sign(
    {
      sub: user?._id.toString(),
    },
    cfg.accessTokenSecret,
    {
      expiresIn: "15m",
    },
  );

  const refreshToken = jwt.sign(
    {
      sub: user?._id.toString(),
    },
    cfg.refreshTokenSecret,
    {
      expiresIn: "7d",
    },
  );

  return res.status(200).json({
    success: true,
    data: {
      id: user?._id.toString(),
      email: user.email,
      username: user.username,
    },
    message: "User Logged in successfully",
  });
};

export { registerUser, loginUser };
