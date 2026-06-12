import { useQuery } from "@tanstack/react-query";
import { getVarieties } from "../api/variety.js";
import { getAuctions } from "../api/auction.js";
import LoadingScreen from "../components/LoadingScreen.jsx";
import VarietyCard from "../components/market/VarietyCard.jsx";
import LotCard from "../components/market/LotCard.jsx";
import { useState } from "react";
import { BsCollection } from "react-icons/bs";

export const AuctionList = () => {
  const [selectedVariety, setSelectedVariety] = useState("all");
  const [gradeFilter, setGradeFilter] = useState("");

  const { data: varieties, isLoading: varietiesLoading } = useQuery({
    queryKey: ["varieties"],
    queryFn: getVarieties,
    staleTime: 30 * 1000,
  });

  const { data: lots, isLoading: lotsLoading } = useQuery({
    queryKey: ["allAuction"],
    queryFn: getAuctions,
    staleTime: 15 * 1000,
  });

  if (varietiesLoading || lotsLoading) return <LoadingScreen />;

  let filteredLots = lots || [];
  if (selectedVariety !== "all") {
    filteredLots = filteredLots.filter(
      (lot) => lot.variety?._id === selectedVariety || lot.variety === selectedVariety
    );
  }
  if (gradeFilter) {
    filteredLots = filteredLots.filter((lot) => lot.grade === gradeFilter);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Active Lots</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Browse and bid on available areca nut auctions</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
          <h2 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
            All Lots
            <span className="text-gray-400 dark:text-gray-500 font-normal ml-1">({filteredLots.length})</span>
          </h2>
          <div className="flex gap-2 sm:ml-auto">
            <select
              value={selectedVariety}
              onChange={(e) => setSelectedVariety(e.target.value)}
              className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">All Varieties</option>
              {varieties?.map((v) => (
                <option key={v._id} value={v._id}>{v.name}</option>
              ))}
            </select>
            <select
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
              className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">All Grades</option>
              <option value="Premium">Premium</option>
              <option value="Grade A">Grade A</option>
              <option value="Grade B">Grade B</option>
              <option value="Grade C">Grade C</option>
            </select>
          </div>
        </div>

        {/* Lots Grid */}
        {filteredLots.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredLots.map((lot) => (
              <LotCard key={lot._id} lot={lot} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <BsCollection className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">No lots found matching your filters</p>
          </div>
        )}
      </main>
    </div>
  );
};
