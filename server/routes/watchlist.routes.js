import express from "express";
import {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
} from "../controllers/watchlist.controller.js";
import { secureRoute } from "../middleware/auth.middleware.js";

const watchlistRoutes = express.Router();
watchlistRoutes.use(secureRoute);

watchlistRoutes.get("/", getWatchlist);
watchlistRoutes.post("/:varietyId", addToWatchlist);
watchlistRoutes.delete("/:varietyId", removeFromWatchlist);

export default watchlistRoutes;
