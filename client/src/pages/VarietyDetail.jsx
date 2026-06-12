import { useParams, Link } from "react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getVarietyById, getVarietyLots, getVarietyPriceHistory } from "../api/variety.js";
import { addToWatchlist, removeFromWatchlist, getWatchlist } from "../api/watchlist.js";
import LoadingScreen from "../components/LoadingScreen.jsx";
import PriceChart from "../components/market/PriceChart.jsx";
import LotCard from "../components/market/LotCard.jsx";
import StatCard from "../components/common/StatCard.jsx";
import { useState } from "react";
import { AiOutlineHeart, AiFillHeart } from "react-icons/ai";

const VarietyDetail = () => {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [period, setPeriod] = useState("7d");
  const [gradeFilter, setGradeFilter] = useState("");

  const { data: variety, isLoading } = useQuery({
    queryKey: ["variety", id],
    queryFn: () => getVarietyById(id),
    staleTime: 30 * 1000,
  });

  const { data: lotsData, isLoading: lotsLoading } = useQuery({
    queryKey: ["varietyLots", id, gradeFilter],
    queryFn: () => getVarietyLots(id, { grade: gradeFilter || undefined }),
    staleTime: 15 * 1000,
  });

  const { data: priceHistory } = useQuery({
    queryKey: ["priceHistory", id, period],
    queryFn: () => getVarietyPriceHistory(id, period),
    staleTime: 60 * 1000,
  });

  const { data: watchlist } = useQuery({
    queryKey: ["watchlist"],
    queryFn: getWatchlist,
    staleTime: 30 * 1000,
  });

  const isWatched = watchlist?.some((w) => (w._id || w) === id);

  const watchlistMutation = useMutation({
    mutationFn: () => (isWatched ? removeFromWatchlist(id) : addToWatchlist(id)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["watchlist"] }),
  });

  if (isLoading) return <LoadingScreen />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Link to="/auction" className="text-sm text-gray-500 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400">&larr; Varieties</Link>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">{variety.name}</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{variety.origin}</p>
            {variety.characteristics && (
              <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">{variety.characteristics}</p>
            )}
          </div>
          <button
            onClick={() => watchlistMutation.mutate()}
            disabled={watchlistMutation.isPending}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-colors ${
              isWatched
                ? "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/30"
                : "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/30"
            }`}
          >
            {isWatched ? <AiFillHeart className="h-4 w-4" /> : <AiOutlineHeart className="h-4 w-4" />}
            <span>{isWatched ? "Remove from Watchlist" : "Add to Watchlist"}</span>
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard label="Avg Price" value={`Rs ${variety.avgPrice?.toLocaleString("en-IN")}`} color="text-emerald-600" />
          <StatCard label="Min Price" value={`Rs ${variety.minPrice?.toLocaleString("en-IN") || "-"}`} color="text-blue-600" />
          <StatCard label="Max Price" value={`Rs ${variety.maxPrice?.toLocaleString("en-IN") || "-"}`} color="text-amber-600" />
          <StatCard label="Active Lots" value={variety.activeLots || 0} sub={`${variety.totalVolume || 0} kg total`} color="text-purple-600" />
        </div>

        {/* Description */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 mb-8">
          <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">{variety.description}</p>
        </div>

        {/* Price Chart */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-gray-900">Price History</h2>
            <div className="flex border border-gray-200 rounded-lg overflow-hidden">
              {["7d", "30d", "90d"].map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                    period === p ? "bg-emerald-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {p.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <PriceChart data={priceHistory || []} height={280} />
        </div>

        {/* Active Lots */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-bold text-gray-900">
              Active Lots {lotsData?.total > 0 && <span className="text-gray-400 text-sm font-normal">({lotsData.total})</span>}
            </h2>
            <div className="flex gap-2">
              <select
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
                className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">All Grades</option>
                <option value="Premium">Premium</option>
                <option value="Grade A">Grade A</option>
                <option value="Grade B">Grade B</option>
                <option value="Grade C">Grade C</option>
              </select>
            </div>
          </div>

          {lotsLoading ? (
            <LoadingScreen />
          ) : lotsData?.lots?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {lotsData.lots.map((lot) => (
                <LotCard key={lot._id} lot={lot} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
              <p className="text-gray-500 mb-3">No active lots for this variety</p>
              <Link
                to="/create"
                className="inline-block px-6 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors"
              >
                Create a Lot
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default VarietyDetail;
