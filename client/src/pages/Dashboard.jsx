import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { dashboardStats } from "../api/auction.js";
import { getVarieties } from "../api/variety.js";
import LoadingScreen from "../components/LoadingScreen.jsx";
import StatCard from "../components/common/StatCard.jsx";
import VarietyCard from "../components/market/VarietyCard.jsx";
import LotCard from "../components/market/LotCard.jsx";
import PriceTicker from "../components/market/PriceTicker.jsx";
import { RiAuctionLine } from "react-icons/ri";
import { AiOutlineBarChart, AiOutlineShoppingCart, AiOutlineRise } from "react-icons/ai";
import { BsBoxSeam } from "react-icons/bs";
import { useLanguage } from "../context/LanguageContext";

const Dashboard = () => {
  const { t } = useLanguage();
  
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["stats"],
    queryFn: dashboardStats,
    staleTime: 15 * 1000,
  });

  const { data: varieties, isLoading: varietiesLoading } = useQuery({
    queryKey: ["varieties"],
    queryFn: getVarieties,
    staleTime: 30 * 1000,
  });

  if (statsLoading || varietiesLoading) return <LoadingScreen />;

  const topVariety = varieties?.reduce((top, v) => (v.activeLots > (top?.activeLots || 0) ? v : top), null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Price Ticker */}
      {varieties && <PriceTicker varieties={varieties} />}

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Market Stats */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">{t('marketOverview')}</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label={t('activeLots')}
              value={stats?.activeAuctions || 0}
              icon={<RiAuctionLine className="h-5 w-5" />}
              color="text-emerald-600"
            />
            <StatCard
              label={t('totalVolume')}
              value={`${stats?.totalVolume || 0} kg`}
              icon={<BsBoxSeam className="h-5 w-5" />}
              color="text-blue-600"
            />
            <StatCard
              label={t('yourLots')}
              value={stats?.userAuctionCount || 0}
              icon={<AiOutlineShoppingCart className="h-5 w-5" />}
              color="text-purple-600"
            />
            <StatCard
              label={t('topVariety')}
              value={topVariety?.name?.split(" ")[0] || "-"}
              sub={topVariety ? `${topVariety.activeLots} active lots` : ""}
              icon={<AiOutlineRise className="h-5 w-5" />}
              color="text-amber-600"
            />
          </div>
        </div>

        {/* Latest Lots */}
        <div className="mb-10">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{t('latestLots')}</h2>
            <Link to="/auction" className="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 text-sm font-medium hover:underline">
              {t('browseAll')}
            </Link>
          </div>
          {stats?.latestAuctions?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {stats.latestAuctions.map((lot) => (
                <LotCard key={lot._id} lot={lot} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
              <RiAuctionLine className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400 mb-3">{t('noActiveLots')}</p>
              <Link
                to="/create"
                className="inline-block px-6 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors"
              >
                {t('createFirstLot')}
              </Link>
            </div>
          )}
        </div>

        {/* Your Lots */}
        {stats?.latestUserAuctions?.length > 0 && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{t('yourLots')}</h2>
              <Link to="/my-lots" className="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 text-sm font-medium hover:underline">
                {t('viewAll')}
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {stats.latestUserAuctions.map((lot) => (
                <LotCard key={lot._id} lot={lot} />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
