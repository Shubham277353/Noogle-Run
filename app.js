import express from "express";
import path from "node:path";
import passport from "passport";
import { fileURLToPath } from "node:url";
import router from "./routes/router.js";
import userRouter from "./routes/userRouter.js";
import session from "express-session";
import configurePassport from "./config/passport.js";
import { PrismaSessionStore } from "@quixo3/prisma-session-store";
import { prisma } from "./lib/prisma.js";
import { folderRouter } from "./routes/folderRouter.js";
import { generateToken } from "./middlewares/csrf.js";

const app = express();
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(
  session({
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: false,
    store: new PrismaSessionStore(prisma, {
      checkPeriod: 2 * 60 * 1000,
      dbRecordIdIsSessionId: true,
      dbRecordIdFunction: undefined,
      cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000,
      },
    }),
  }),
);

app.use(passport.initialize());
app.use(passport.session());

configurePassport(passport);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.use((req, res, next) => {
  res.locals.csrfToken = generateToken(req);
  next();
});

app.use("/", router);
app.use("/users", userRouter);
app.use("/folder", folderRouter);

const PORT = process.env.PORT || 3000;

app.listen(PORT, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Server listening on port ${PORT}`);
});
