import { useQuery } from "@tanstack/react-query";
import { getMyAuctions } from "../api/auction.js";
import LoadingScreen from "../components/LoadingScreen.jsx";
import LotCard from "../components/market/LotCard.jsx";
import { Link } from "react-router";
import { RiAuctionLine } from "react-icons/ri";

export const MyAuction = () => {
  const { data: lots, isLoading } = useQuery({
    queryKey: ["myauctions"],
    queryFn: getMyAuctions,
    staleTime: 15 * 1000,
  });

  if (isLoading) return <LoadingScreen />;

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Lots</h1>
            <p className="text-sm text-gray-500 mt-1">
              {lots?.length || 0} lot{lots?.length !== 1 ? "s" : ""} listed
            </p>
          </div>
          <Link
            to="/create"
            className="px-4 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-xl hover:bg-emerald-700 transition-colors"
          >
            + New Lot
          </Link>
        </div>

        {lots && lots.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {lots.map((lot) => (
              <LotCard key={lot._id} lot={lot} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <RiAuctionLine className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">You haven't created any lots yet</p>
            <Link
              to="/create"
              className="inline-block px-6 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors"
            >
              Create Your First Lot
            </Link>
          </div>
        )}
      </main>
    </div>
  );
};
