import { Router } from "express";
import { deleteFile, deleteFolder, downloadFile, getFolder, postFile, postFolder, postShareData, renameFolder, showFile } from "../controllers/folderController.js";
import folderAccessCheck from "../middlewares/folderAccessCheck.js";
import fetchFolders from "../middlewares/fetchFolders.js";
import authCheck from "../middlewares/authCheck.js";
import upload1 from "../middlewares/memorySave.js";
import fileTypeCheck from "../middlewares/filetTypeCheck.js";
import fileAccessCheck from "../middlewares/fileAccessCheck.js";
import { validateCreateFolderForm, validateRenameFolderForm, validateShareForm } from  "../middlewares/validateForms.js";

const folderRouter = Router();

folderRouter.post("/new", authCheck, validateCreateFolderForm, postFolder);
folderRouter.get("/:id", authCheck, folderAccessCheck, fetchFolders, getFolder);
folderRouter.get("/:id/delete", authCheck, folderAccessCheck, fetchFolders, deleteFolder);
folderRouter.post("/:id/rename", authCheck, folderAccessCheck, fetchFolders, validateRenameFolderForm, renameFolder);
folderRouter.post("/:id/upload", authCheck, folderAccessCheck,upload1.single("userFile"), fileTypeCheck, postFile);
folderRouter.get("/:id/:fileId",authCheck, fileAccessCheck, fetchFolders, showFile);
folderRouter.get("/:id/:fileId/download",authCheck, fileAccessCheck, fetchFolders, downloadFile);
folderRouter.get("/:id/:fileId/delete",authCheck, fileAccessCheck, fetchFolders, deleteFile );
folderRouter.post("/:id/share",authCheck, folderAccessCheck, validateShareForm, postShareData );

export {folderRouter};