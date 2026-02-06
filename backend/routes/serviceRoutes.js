import express from "express";
import {
  createService,
  getServices,
  deleteService,
} from "../controllers/serviceController.js";

router.route("/:id").delete(deleteService);

const router = express.Router();

router.route("/")
  .get(getServices)
  .post(createService);

export default router;
