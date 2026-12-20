import { Router } from "express";
import { getMainPage } from "../controllers/mainController.js";
import authCheck from "../middlewares/authCheck.js";
import fetchFolders from "../middlewares/fetchFolders.js";
import { downloadFile, sharedFile, shareFolder } from "../controllers/folderController.js";
import validateShareAccess from "../middlewares/tokenExpiryCheck.js";

const router = Router();

router.get("/", authCheck, fetchFolders, getMainPage);
router.get("/share/:token", validateShareAccess, shareFolder);
router.get("/share/:token/:id", validateShareAccess, sharedFile);
router.get("/share/:token/:fileId/download", validateShareAccess, downloadFile);

export default router;