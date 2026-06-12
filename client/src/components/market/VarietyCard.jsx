import { Link } from "react-router";
import { AiOutlineArrowUp, AiOutlineArrowDown } from "react-icons/ai";

export default function VarietyCard({ variety }) {
  const isUp = variety.change24h >= 0;
  const price = variety.avgPrice || variety.basePrice;

  return (
    <Link
      to={`/variety/${variety._id}`}
      className="block bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg hover:border-emerald-200 dark:hover:border-emerald-700 transition-all duration-200 group"
    >
      {/* Image */}
      <div className="relative h-32 overflow-hidden bg-gradient-to-br from-emerald-100 to-green-100 dark:from-emerald-900/30 dark:to-green-900/30">
        {variety.image ? (
          <img
            src={variety.image}
            alt={variety.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <span className="text-4xl font-bold text-emerald-600 dark:text-emerald-400">
              {variety.name.charAt(0)}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm truncate group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
              {variety.name}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{variety.origin}</p>
          </div>
          <div
            className={`flex items-center space-x-0.5 px-2 py-1 rounded-full text-xs font-semibold ${
              isUp
                ? "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300"
                : "bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300"
            }`}
          >
            {isUp ? <AiOutlineArrowUp className="h-3 w-3" /> : <AiOutlineArrowDown className="h-3 w-3" />}
            <span>{Math.abs(variety.change24h || 0).toFixed(1)}%</span>
          </div>
        </div>

        <div className="flex items-end justify-between">
          <div>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              Rs {price.toLocaleString("en-IN")}
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500">per kg</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {variety.activeLots || 0} active lot{variety.activeLots !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}
