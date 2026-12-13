import { Router } from "express";
import {
    listFiles,
    readFiles,
    updateFiles,
    createFiles,
    editFile,
    createFolder,
    deleteFile,
    renameFile,
    searchFiles,
    devLogs,
    installPackages,
    checkProject,
    downloadProject,
} from "../controllers/files.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
    readSchema,
    updateSchema,
    createSchema,
    editSchema,
    folderSchema,
    removeSchema,
    renameSchema,
    searchSchema,
    devLogsSchema,
    installSchema,
    checkSchema,
} from "../validators/files.validator.js";

const router = Router();

router.get("/list-files", listFiles);
router.get("/read-files", validate(readSchema, "query"), readFiles);
router.patch("/update-files", validate(updateSchema), updateFiles);
router.post("/create-files", validate(createSchema), createFiles);
router.post("/edit-file", validate(editSchema), editFile);
router.post("/folders", validate(folderSchema), createFolder);
router.delete("/files", validate(removeSchema), deleteFile);
router.post("/rename", validate(renameSchema), renameFile);
router.get("/search", validate(searchSchema, "query"), searchFiles);
router.get("/dev-logs", validate(devLogsSchema, "query"), devLogs);
router.post("/install", validate(installSchema), installPackages);
router.post("/check", validate(checkSchema), checkProject);
router.get("/download", downloadProject);

export default router;
