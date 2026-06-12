import { useQuery } from "@tanstack/react-query";
import { getPortfolio } from "../api/portfolio.js";
import { getUserPayments, releasePayment } from "../api/payment.js";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import LoadingScreen from "../components/LoadingScreen.jsx";
import StatCard from "../components/common/StatCard.jsx";
import { Link } from "react-router";
import { useState } from "react";
import { AiOutlinePieChart, AiOutlineTrophy, AiOutlinePercentage, AiOutlineDollar } from "react-icons/ai";
import { RiMoneyRupeeCircleLine, RiShieldCheckLine } from "react-icons/ri";
import { useLanguage } from "../context/LanguageContext";

const Portfolio = () => {
  const [tab, setTab] = useState("active");
  const { t } = useLanguage();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["portfolio"],
    queryFn: getPortfolio,
    staleTime: 15 * 1000,
  });

  const { data: payments } = useQuery({
    queryKey: ["userPayments"],
    queryFn: getUserPayments,
    staleTime: 15 * 1000,
  });

  const releaseMutate = useMutation({
    mutationFn: releasePayment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userPayments"] });
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
    },
  });

  if (isLoading) return <LoadingScreen />;

  const { activeBids = [], wonAuctions = [], stats = {} } = data || {};

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
            <AiOutlinePieChart className="h-6 w-6 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('yourPortfolio')}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t('trackBids')}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            label={t('activeBids')}
            value={stats.totalActiveBids || 0}
            icon={<AiOutlinePieChart className="h-5 w-5" />}
            color="text-blue-600"
          />
          <StatCard
            label={t('wonAuctions')}
            value={stats.totalWon || 0}
            icon={<AiOutlineTrophy className="h-5 w-5" />}
            color="text-emerald-600"
          />
          <StatCard
            label={t('winRate')}
            value={`${stats.winRate || 0}%`}
            icon={<AiOutlinePercentage className="h-5 w-5" />}
            color="text-amber-600"
          />
          <StatCard
            label={t('totalInvestment')}
            value={`Rs ${(stats.totalInvestment || 0).toLocaleString("en-IN")}`}
            icon={<AiOutlineDollar className="h-5 w-5" />}
            color="text-purple-600"
          />
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700 mb-6 bg-white dark:bg-gray-800 rounded-t-xl overflow-hidden shadow-sm">
          {[
            { key: "active", label: t('activeBids'), count: activeBids.length },
            { key: "won", label: t('won'), count: wonAuctions.length },
            { key: "payments", label: t('payments'), count: payments?.length || 0 },
          ].map((t_item) => (
            <button
              key={t_item.key}
              onClick={() => setTab(t_item.key)}
              className={`flex-1 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                tab === t_item.key
                  ? "border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20"
                  : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              {t_item.label}
              {t_item.count > 0 && (
                <span className="ml-2 px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs rounded-full">{t_item.count}</span>
              )}
            </button>
          ))}
        </div>

        {/* Active Bids */}
        {tab === "active" && (
          <div>
            {activeBids.length > 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                      <tr>
                        <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-300">{t('lot')}</th>
                        <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-300">{t('varieties').slice(0, -1)}</th>
                        <th className="text-right px-4 py-3 font-medium text-gray-500 dark:text-gray-300">{t('yourBid')}</th>
                        <th className="text-right px-4 py-3 font-medium text-gray-500 dark:text-gray-300">{t('current')}</th>
                        <th className="text-center px-4 py-3 font-medium text-gray-500 dark:text-gray-300">{t('status')}</th>
                        <th className="text-right px-4 py-3 font-medium text-gray-500 dark:text-gray-300">{t('timeLeft')}</th>
                        <th className="px-4 py-3"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                      {activeBids.map((bid) => {
                        const daysLeft = Math.ceil(bid.timeLeft / (1000 * 60 * 60 * 24));
                        return (
                          <tr key={bid._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                            <td className="px-4 py-3 font-medium text-gray-900 dark:text-white max-w-[160px] truncate">
                              {bid.itemName}
                            </td>
                            <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                              {bid.variety?.name || "-"}
                            </td>
                            <td className="px-4 py-3 text-right font-semibold text-gray-900 dark:text-white">
                              Rs {bid.yourBid?.toLocaleString("en-IN")}
                            </td>
                            <td className="px-4 py-3 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                              Rs {bid.currentPrice?.toLocaleString("en-IN")}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                bid.isLeading ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300" : "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300"
                              }`}>
                                {bid.isLeading ? t('leading') : t('outbid')}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right text-gray-500 dark:text-gray-400">
                              {daysLeft > 0 ? `${daysLeft}d` : "<1d"}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <Link
                                to={`/auction/${bid._id}`}
                                className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-medium text-xs"
                              >
                                {t('view')}
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                <AiOutlinePieChart className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400">{t('noActiveBids')}</p>
                <Link to="/auction" className="text-emerald-600 dark:text-emerald-400 hover:underline text-sm mt-2 inline-block">
                  {t('browseLots')}
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Won Auctions */}
        {tab === "won" && (
          <div>
            {wonAuctions.length > 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                      <tr>
                        <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-300">{t('lot')}</th>
                        <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-300">{t('varieties').slice(0, -1)}</th>
                        <th className="text-right px-4 py-3 font-medium text-gray-500 dark:text-gray-300">{t('qty')}</th>
                        <th className="text-right px-4 py-3 font-medium text-gray-500 dark:text-gray-300">{t('winningBid')}</th>
                        <th className="text-right px-4 py-3 font-medium text-gray-500 dark:text-gray-300">{t('date')}</th>
                        <th className="px-4 py-3"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                      {wonAuctions.map((item) => (
                        <tr key={item._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                          <td className="px-4 py-3 font-medium text-gray-900 dark:text-white max-w-[160px] truncate">
                            {item.itemName}
                          </td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{item.variety?.name || "-"}</td>
                          <td className="px-4 py-3 text-right text-gray-600 dark:text-gray-300">{item.quantity ? `${item.quantity} kg` : "-"}</td>
                          <td className="px-4 py-3 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                            Rs {item.winningBid?.toLocaleString("en-IN")}
                          </td>
                          <td className="px-4 py-3 text-right text-gray-500 dark:text-gray-400">
                            {item.endDate ? new Date(item.endDate).toLocaleDateString() : "-"}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Link
                              to={`/payment/${item._id}`}
                              className="inline-block px-3 py-1 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 transition-colors"
                            >
                              {t('payNow')}
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                <AiOutlineTrophy className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400">{t('noWonAuctions')}</p>
              </div>
            )}
          </div>
        )}

        {/* Payments Tab */}
        {tab === "payments" && (
          <div>
            {payments && payments.length > 0 ? (
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                      <tr>
                        <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-300">{t('lot')}</th>
                        <th className="text-right px-4 py-3 font-medium text-gray-500 dark:text-gray-300">Amount</th>
                        <th className="text-center px-4 py-3 font-medium text-gray-500 dark:text-gray-300">{t('status')}</th>
                        <th className="text-center px-4 py-3 font-medium text-gray-500 dark:text-gray-300">Escrow</th>
                        <th className="text-right px-4 py-3 font-medium text-gray-500 dark:text-gray-300">{t('date')}</th>
                        <th className="px-4 py-3"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                      {payments.map((payment) => (
                        <tr key={payment._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                          <td className="px-4 py-3 font-medium text-gray-900 dark:text-white max-w-[160px] truncate">
                            {payment.lot?.itemName || "-"}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                            Rs {(payment.amount / 100).toLocaleString("en-IN")}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              payment.status === "released" ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300" :
                              payment.status === "authorized" ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300" :
                              payment.status === "created" ? "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300" :
                              "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                            }`}>
                              {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            {payment.escrowHeld ? (
                              <span className="flex items-center justify-center gap-1 text-xs text-blue-600 dark:text-blue-400">
                                <RiShieldCheckLine className="h-3.5 w-3.5" /> Held
                              </span>
                            ) : (
                              <span className="text-xs text-gray-400">-</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right text-gray-500 dark:text-gray-400">
                            {new Date(payment.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3 text-right">
                            {payment.status === "authorized" && (
                              <button
                                onClick={() => releaseMutate.mutate(payment._id)}
                                disabled={releaseMutate.isPending}
                                className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-medium text-xs disabled:opacity-50"
                              >
                                Release
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                <RiMoneyRupeeCircleLine className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400">{t('noPayments')}</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Portfolio;
