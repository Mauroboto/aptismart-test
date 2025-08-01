import bcrypt from "bcrypt";
import mongoose from "mongoose";
import User from "../models/User.js";
import UserSecurity from "../models/UserSecurity.js";
import UserRole from "../models/UserRole.js";
import RefreshToken from "../models/RefreshToken.js";
import { generateAccessToken, generateRefreshToken } from "../utils/jwt.js";
import { encrypt } from "../utils/encryption.js";
import Role from "../models/Role.js";

export const register = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { Nome, Cognome, Email, Password, roleName, apiKey } = req.body;
    console.log("Request body:", req.body);
    if (!Nome || !Cognome || !Email || !Password) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ Email }).session(session);
    if (existingUser) {
      await session.abortTransaction();
      session.endSession();
      return res.status(422).json({ message: "Email already registered" });
    }

    const user = await User.create([{ Nome, Cognome, Email }], { session });
    const hashedPassword = await bcrypt.hash(Password, 10);
    const securityData = { UtenteID: user[0]._id, Password: hashedPassword };
    if (apiKey) {
      const { encryptedData, iv } = encrypt(apiKey);
      securityData.encryptedApiKey = encryptedData;
      securityData.encryptionIv = iv;
    }
    await UserSecurity.create([securityData], { session });

    if (roleName) {
      console.log("Searching for role:", roleName);
      const role = await Role.findOne({ Nome: roleName }).session(session);
      console.log("Role found:", role);
      if (!role) {
        console.log("Invalid role, aborting transaction");
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ message: "Invalid role" });
      }
      await UserRole.create([{ UtenteID: user[0]._id, RoleID: role._id }], {
        session,
      });
    }

    await session.commitTransaction();
    session.endSession();
    console.log("User registered successfully, transaction committed");
    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    console.error("Error in register:", error);
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { Email, Password } = req.body;
    const user = await User.findOne({ Email });
    if (!user) {
      return res.status(401).json({ message: "Invalid Credentials" });
    }

    const userSecurity = await UserSecurity.findOne({ UtenteID: user._id });
    if (
      !userSecurity ||
      !(await bcrypt.compare(Password, userSecurity.Password))
    ) {
      return res.status(401).json({ message: "Invalid Credentials" });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    await RefreshToken.create({
      userId: user._id,
      token: refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    });

    res.json({ accessToken, refreshToken });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ message: "Refresh Token Required" });
    }

    const tokenDoc = await RefreshToken.findOne({ token: refreshToken });
    if (!tokenDoc || tokenDoc.expiresAt < new Date()) {
      return res
        .status(401)
        .json({ message: "Refresh token Invalid or Expired" });
    }

    const decoded = verifyToken(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: "Usuario not found" });
    }

    const newAccessToken = generateAccessToken(user);
    res.json({ accessToken: newAccessToken });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("Nome Cognome Email");
    res.json(user);
  } catch (error) {
    next(error);
  }
};

export const adminAccess = async (req, res, next) => {
  try {
    res.json({ message: "Admin Access Granted" });
  } catch (error) {
    next(error);
  }
};
