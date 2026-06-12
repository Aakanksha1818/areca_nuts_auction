import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getWatchlist, removeFromWatchlist } from "../api/watchlist.js";
import { getVarieties } from "../api/variety.js";
import LoadingScreen from "../components/LoadingScreen.jsx";
import VarietyCard from "../components/market/VarietyCard.jsx";
import { AiOutlineHeart } from "react-icons/ai";
import { useLanguage } from "../context/LanguageContext";
import { RiPlantLine } from "react-icons/ri";

const Watchlist = () => {
  const queryClient = useQueryClient();
  const { t } = useLanguage();

  const { data: watchlistItems, isLoading } = useQuery({
    queryKey: ["watchlist"],
    queryFn: getWatchlist,
    staleTime: 15 * 1000,
  });

  const { data: allVarieties } = useQuery({
    queryKey: ["varieties"],
    queryFn: getVarieties,
    staleTime: 30 * 1000,
  });

  const removeMutation = useMutation({
    mutationFn: removeFromWatchlist,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["watchlist"] }),
  });

  if (isLoading) return <LoadingScreen />;

  // Match watchlist IDs with full variety data
  const watchedVarieties = (watchlistItems || []).map((item) => {
    const id = item._id || item;
    const full = allVarieties?.find((v) => v._id === id);
    return full || { _id: id, name: item.name || "Unknown", origin: item.origin || "", basePrice: item.basePrice || 0, avgPrice: item.basePrice || 0, change24h: 0, activeLots: 0 };
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-xl">
            <AiOutlineHeart className="h-6 w-6 text-red-600 dark:text-red-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('yourWatchlist')}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {t('trackFavorites')}
            </p>
          </div>
        </div>

        {watchedVarieties.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {watchedVarieties.map((v) => (
              <div key={v._id} className="relative group">
                <VarietyCard variety={v} />
                <button
                  onClick={(e) => { e.preventDefault(); removeMutation.mutate(v._id); }}
                  className="absolute top-2 right-2 p-1.5 bg-white dark:bg-gray-800 rounded-full shadow-md border border-gray-200 dark:border-gray-700 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 opacity-0 group-hover:opacity-100 transition-all"
                  title={t('remove')}
                >
                  <AiOutlineHeart className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-700 mb-4">
              <RiPlantLine className="h-10 w-10 text-gray-400 dark:text-gray-500" />
            </div>
            <p className="text-gray-600 dark:text-gray-300 font-medium mb-2">{t('watchlistEmpty')}</p>
            <p className="text-gray-400 dark:text-gray-500 text-sm">{t('browseVarieties')}</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Watchlist;
