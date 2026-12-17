import { body, param } from "express-validator";

// Same password rules as the auth service signup / reset-password validators,
// so a password that is valid there is valid here.
const passwordRules = (field) =>
  body(field)
    .isString()
    .withMessage("New password is required")
    .isLength({ min: 8, max: 128 })
    .withMessage("Password must be between 8 and 128 characters")
    .matches(/[a-z]/)
    .withMessage("Password must contain a lowercase letter")
    .matches(/[A-Z]/)
    .withMessage("Password must contain an uppercase letter")
    .matches(/\d/)
    .withMessage("Password must contain a number");

export const updateProfileValidator = [
  body("username")
    .isString()
    .withMessage("Username is required")
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage("Username must be between 3 and 50 characters")
    .matches(/^[a-zA-Z0-9_.-]+$/)
    .withMessage("Username can only contain letters, numbers, underscores, dots and hyphens"),
];

export const updatePasswordValidator = [
  body("currentPassword")
    .isString()
    .notEmpty()
    .withMessage("Current password is required")
    .isLength({ max: 128 })
    .withMessage("Current password is too long"),

  passwordRules("newPassword"),

  body("newPassword")
    .custom((value, { req }) => value !== req.body.currentPassword)
    .withMessage("New password must be different from current password"),

  body("confirmPassword")
    .isString()
    .withMessage("Confirm password is required")
    .custom((value, { req }) => value === req.body.newPassword)
    .withMessage("Passwords do not match"),
];

export const userIdValidator = [
  param("userId")
    .notEmpty()
    .withMessage("User ID is required")
    .isMongoId()
    .withMessage("Invalid user ID format"),
];
