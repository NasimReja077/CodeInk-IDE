import { Router } from "express";
import { routeHttp } from "../controllers/router.controller.js";

const router = Router();
router.use(routeHttp);

export default router;
