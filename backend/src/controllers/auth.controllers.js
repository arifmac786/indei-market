// backend/src/controllers/auth.controller.js
import User from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import uploadOnCloudinary from "../utils/cloudinary.js";

/**
 * Signup controller
 * - expects multipart/form-data with fields: name, email, password and file field 'avatar'
 * - uploads avatar to Cloudinary and removes local file
 * - creates user and returns user + JWT token
 */
export const signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Basic validation
    if (!name || !email || !password) {
      throw new ApiError(400, "Name, email and password are required");
    }

    // Duplicate email check
    const exist = await User.findOne({ email });
    if (exist) {
      throw new ApiError(400, "Email already registered");
    }

    // Avatar handling (multer should put file on disk at req.file.path)
    let avatarUrl = null;
    if (req.file && req.file.path) {
      try {
        const avatarData = await uploadOnCloudinary(req.file.path);
        if (!avatarData || !avatarData.url) {
          throw new Error("No URL returned from Cloudinary");
        }
        avatarUrl = avatarData.url;
      } catch (err) {
        // Wrap cloudinary/upload specific errors
        throw new ApiError(500, "Failed to upload avatar. Please try again.");
      }
    }

    // Create user (password hashing handled in model pre-save)
    const user = await User.create({
      name,
      email,
      password,
      avatar: avatarUrl,
    });

    // Generate auth token
    const token = user.generateJWT();

    // Response (user.toJSON will hide password)

    return res
      .status(201)
      .json(new ApiResponse(201, "User created successfully", user));
  } catch (error) {
    next(error);
  }
};

/**
 * Login controller
 * - expects JSON body with email and password
 * - finds user, compares password, returns user + JWT token
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new ApiError(400, "Email and password are required");
    }

    // Find user and include password for comparison
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      throw new ApiError(401, "Invalid credentials");
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new ApiError(401, "Invalid credentials");
    }

    // Generate token
    const token = user.generateJWT();
    // Remove password before sending (toJSON will handle if you pass full user doc)
    // But since we used select('+password'), convert to object and remove password manually if needed
    const userSafe = user.toObject();
    delete userSafe.password;
    delete userSafe.__v;

    return res
      .status(200)
      .json(new ApiResponse(200, "User Login successfully", userSafe));
  } catch (error) {
    next(error);
  }
};
