// backend/src/routes/auth.routes.js
import express from "express";

import { signup } from "../controllers/auth.controllers.js";
import { login } from "../controllers/auth.controllers.js";
import upload from "../middlewares/multer.js";

const router = express.Router();

router.post("/signup", upload.single("avatar"), signup);
router.post("/login", login);

export default router;
