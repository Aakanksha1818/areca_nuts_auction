import express from "express";
import {
  getAllVarieties,
  getVarietyById,
  getVarietyLots,
  getVarietyPriceHistory,
} from "../controllers/variety.controller.js";
import { secureRoute } from "../middleware/auth.middleware.js";

const varietyRoutes = express.Router();
varietyRoutes.use(secureRoute);

varietyRoutes.get("/", getAllVarieties);
varietyRoutes.get("/:id", getVarietyById);
varietyRoutes.get("/:id/lots", getVarietyLots);
varietyRoutes.get("/:id/price-history", getVarietyPriceHistory);

export default varietyRoutes;
