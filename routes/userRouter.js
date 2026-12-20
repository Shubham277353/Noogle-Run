import { Router } from "express";
import {
  getLoginForm,
  getSignUpForm,
  postSignupForm,
} from "../controllers/userController.js";
import { validateForm } from "../middlewares/signUpValidaton.js";
import passport from "passport";
import { csrfSynchronisedProtection } from "../middlewares/csrf.js";

const userRouter = Router();

userRouter.get("/sign-up", getSignUpForm);
userRouter.post("/sign-up", validateForm, csrfSynchronisedProtection, postSignupForm);

userRouter.get("/login", getLoginForm);
userRouter.post(
  "/login",
  validateForm,
  csrfSynchronisedProtection,
  passport.authenticate("local", {
    successRedirect: "/",
    failureRedirect: "/users/login",
    failureMessage: true,
  }),
);

userRouter.post("/logout", csrfSynchronisedProtection, (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }

    res.redirect("/");
  });
});

export default userRouter;
