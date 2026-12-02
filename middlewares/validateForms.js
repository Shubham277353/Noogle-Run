import { body, validationResult } from "express-validator";
import { prisma } from "../lib/prisma";

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

const validateShareForm = [
  body("time")
    .isIn([1, 7, 10])
    .withMessage("choice must be 1, 7, 10 only")
    .toInt()
    .notEmpty.withMessage("expiry days can't be empty"),
  handleValidationErrors,
];

const validateCreateFolderForm = [
    body("")
]


