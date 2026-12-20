import { Router } from "express";
import { getMainPage } from "../controllers/mainController.js";
import authCheck from "../middlewares/authCheck.js";
import fetchFolders from "../middlewares/fetchFolders.js";
import { sharedFile, shareFolder } from "../controllers/folderController.js";

const router = Router();

router.get("/", authCheck, fetchFolders, getMainPage);
router.get("/share/:token", shareFolder);
router.get("/share/:token/:id", sharedFile);

export default router;