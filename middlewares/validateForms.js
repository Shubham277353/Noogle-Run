import { body, validationResult } from "express-validator";

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

const validateShareForm = [
  body("time")
    .notEmpty()
    .withMessage("expiry days can't be empty")
    .isIn([1, 7, 10])
    .withMessage("choice must be 1, 7, 10 only")
    .toInt(),
  handleValidationErrors,
];

const validateCreateFolderForm = [
  body("folderName")
    .isString()
    .withMessage("Folder name must be a string")
    .trim()
    .notEmpty()
    .withMessage("Folder name can't be empty")
    .isLength({ max: 20 })
    .withMessage("Name length can't be more than 20"),
  handleValidationErrors,
];

const validateRenameFolderForm = [
  body("RenameFolderName")
    .isString()
    .withMessage("Folder name must be a string")
    .trim()
    .notEmpty()
    .withMessage("Folder name can't be empty")
    .isLength({ max: 20 })
    .withMessage("Name length can't be more than 20"),
  handleValidationErrors,
];

export {
  validateShareForm,
  validateCreateFolderForm,
  validateRenameFolderForm,
};
