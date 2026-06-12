import express from "express";
import { getPortfolio } from "../controllers/portfolio.controller.js";
import { secureRoute } from "../middleware/auth.middleware.js";

const portfolioRoutes = express.Router();
portfolioRoutes.use(secureRoute);

portfolioRoutes.get("/", getPortfolio);

export default portfolioRoutes;
