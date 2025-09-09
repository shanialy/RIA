import { Request, Response } from "express";
import UserModel from "../models/UserModel";
import AuthConfig from "../config/authConfig";
import { compare, hash } from "bcrypt";
import ResponseUtil from "../utils/Response/responseUtils";
import { loginSchema, signupSchema } from "../validators/authValidators";
import { compareSync } from "bcrypt";
import { generateToken } from "../utils/Token";
import { AUTH_CONSTANTS } from "../constants/messages";
import { STATUS_CODES } from "../constants/statusCodes";
import { generateRandomToken, makeURL } from "../utils/BaseUrlConcatinator";
import { CustomRequest } from "../interfaces/auth";

export const signup = async (req: Request, res: Response) => {
  try {
    const { email, password } = signupSchema.parse(req.body);
    const userExist = await UserModel.findOne({
      email: email,
    });
    if (userExist) {
      return ResponseUtil.errorResponse(
        res,
        STATUS_CODES.BAD_REQUEST,
        AUTH_CONSTANTS.USER_ALREADY_EXISTS
      );
    }
    const hashPassword = await hash(password, String(AuthConfig.SALT));
    const user = await UserModel.create({
      email: email,
      password: hashPassword,
    });

    return ResponseUtil.successResponse(
      res,
      STATUS_CODES.SUCCESS,
      { user },
      "Signup successfully"
    );
  } catch (error: any) {
    ResponseUtil.handleError(res, error);
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    let user: any = await UserModel.findOne({ email }).select(
      "-resetPasswordToken -resetPasswordExpires"
    );

    if (!user) {
      return ResponseUtil.errorResponse(
        res,
        STATUS_CODES.NOT_FOUND,
        AUTH_CONSTANTS.USER_NOT_FOUND
      );
    }

    const hashpass = compareSync(password, String(user.password));

    if (!hashpass) {
      return ResponseUtil.errorResponse(
        res,
        STATUS_CODES.BAD_REQUEST,
        AUTH_CONSTANTS.PASSWORD_MISMATCH
      );
    }

    const token = generateToken({
      email: email,
      id: String(user._id),
      name: String(user.name),
    });

    return ResponseUtil.successResponse(
      res,
      STATUS_CODES.SUCCESS,
      { user, token },
      AUTH_CONSTANTS.LOGGED_IN
    );
  } catch (err) {
    ResponseUtil.handleError(res, err);
  }
};

export const getProfile = async (req: CustomRequest, res: Response) => {
  try {
    let user: any = await UserModel.findById(req.userId).select(
      "-resetPasswordToken -resetPasswordExpires"
    );
    if (!user) {
      return ResponseUtil.errorResponse(
        res,
        STATUS_CODES.NOT_FOUND,
        AUTH_CONSTANTS.USER_NOT_FOUND
      );
    }
    return ResponseUtil.successResponse(
      res,
      STATUS_CODES.SUCCESS,
      { user },
      AUTH_CONSTANTS.USER_FETCHED
    );
  } catch (err) {
    ResponseUtil.handleError(res, err);
  }
};

export const updateProfile = async (req: CustomRequest, res: Response) => {
  try {
    const { file, body, userId } = req;

    let password: undefined | string;

    const userDetails = await UserModel.findById(userId);

    if (!userDetails) {
      return ResponseUtil.errorResponse(
        res,
        STATUS_CODES.NOT_FOUND,
        AUTH_CONSTANTS.USER_NOT_FOUND
      );
    }

    const { oldPassword, newPassword } = body;

    if (oldPassword && newPassword) {
      const matchedpassword = await compare(
        oldPassword,
        userDetails.password as string
      );
      if (!matchedpassword) {
        return ResponseUtil.errorResponse(
          res,
          STATUS_CODES.BAD_REQUEST,
          AUTH_CONSTANTS.OLD_PASSWORD_NOT_MATCHED
        );
      }

      password = await hash(newPassword, AuthConfig.SALT as string);
    }

    const profilePicture = file ? makeURL(file.filename) : undefined;

    const updateData: any = {};

    if (body.name) {
      updateData.name = body.name;
    }

    if (profilePicture) {
      updateData.profilePicture = profilePicture;
    }

    if (password) {
      updateData.password = password;
    }

    let user: any = await UserModel.findByIdAndUpdate(userId, updateData, {
      new: true,
    });

    return ResponseUtil.successResponse(
      res,
      STATUS_CODES.SUCCESS,
      { user },
      AUTH_CONSTANTS.PROFILE_UPDATED
    );
  } catch (err) {
    return ResponseUtil.handleError(res, err);
  }
};

export const forgotPassword = async (req: CustomRequest, res: Response) => {
  try {
    const { email } = req.body;

    const user = await UserModel.findOne({ email });
    if (!user) {
      return ResponseUtil.errorResponse(
        res,
        STATUS_CODES.NOT_FOUND,
        AUTH_CONSTANTS.USER_NOT_FOUND
      );
    }
    const randomToken = generateRandomToken();

    await UserModel.findByIdAndUpdate(user._id, {
      resetPasswordToken: randomToken,
      resetPasswordExpires: Date.now() + 3600000,
    });

    return ResponseUtil.successResponse(
      res,
      STATUS_CODES.SUCCESS,
      {},
      "Link sent to your email address."
    );
  } catch (err) {
    ResponseUtil.handleError(res, err);
  }
};

export const resetPassword = async (req: CustomRequest, res: Response) => {
  try {
    const { password } = req.body;
    const { token } = req.query;

    const user = await UserModel.findOne({ resetPasswordToken: token });
    if (!user) {
      return ResponseUtil.errorResponse(
        res,
        STATUS_CODES.NOT_FOUND,
        "Link is invalid or expired."
      );
    }

    if (
      user.resetPasswordExpires &&
      Date.now() > user.resetPasswordExpires.getTime()
    ) {
      return ResponseUtil.errorResponse(
        res,
        STATUS_CODES.BAD_REQUEST,
        "Session expired"
      );
    }

    const newPassword = await hash(password, String(AuthConfig.SALT));

    await UserModel.findByIdAndUpdate(user._id, {
      password: newPassword,
      resetPasswordToken: undefined,
      resetPasswordExpires: undefined,
    });

    return ResponseUtil.successResponse(
      res,
      STATUS_CODES.SUCCESS,
      {},
      "Password reset successfully. Please login with new password."
    );
  } catch (err) {
    ResponseUtil.handleError(res, err);
  }
};
