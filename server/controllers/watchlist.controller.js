import User from "../models/user.model.js";
import Variety from "../models/variety.model.js";

export const getWatchlist = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate("watchlist");
    res.status(200).json(user.watchlist || []);
  } catch (error) {
    res.status(500).json({ message: "Error fetching watchlist", error: error.message });
  }
};

export const addToWatchlist = async (req, res) => {
  try {
    const { varietyId } = req.params;
    const variety = await Variety.findById(varietyId);
    if (!variety) return res.status(404).json({ message: "Variety not found" });

    const user = await User.findById(req.user.id);
    if (user.watchlist.includes(varietyId)) {
      return res.status(400).json({ message: "Already in watchlist" });
    }

    user.watchlist.push(varietyId);
    await user.save();
    res.status(200).json({ message: "Added to watchlist" });
  } catch (error) {
    res.status(500).json({ message: "Error adding to watchlist", error: error.message });
  }
};

export const removeFromWatchlist = async (req, res) => {
  try {
    const { varietyId } = req.params;
    const user = await User.findById(req.user.id);
    user.watchlist = user.watchlist.filter((id) => id.toString() !== varietyId);
    await user.save();
    res.status(200).json({ message: "Removed from watchlist" });
  } catch (error) {
    res.status(500).json({ message: "Error removing from watchlist", error: error.message });
  }
};
