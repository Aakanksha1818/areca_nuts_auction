import { Link } from "react-router";

export default function LotCard({ lot }) {
  const daysLeft = Math.ceil(lot.timeLeft / (1000 * 60 * 60 * 24));
  const isActive = lot.timeLeft > 0;

  const gradeColors = {
    Premium: "bg-amber-100 text-amber-800",
    "Grade A": "bg-emerald-100 text-emerald-800",
    "Grade B": "bg-blue-100 text-blue-800",
    "Grade C": "bg-gray-100 text-gray-700",
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
      {/* Image */}
      <div className="relative h-40 overflow-hidden bg-gray-100 dark:bg-gray-700">
        <img
          src={lot.itemPhoto || "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400&q=80"}
          alt={lot.itemName}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-2 left-2 flex gap-1.5">
          {lot.grade && (
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${gradeColors[lot.grade] || gradeColors["Grade C"]}`}>
              {lot.grade}
            </span>
          )}
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-medium ${
              isActive ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300" : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
            }`}
          >
            {isActive ? `${daysLeft}d left` : "Ended"}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-1 truncate">
          {lot.itemName}
        </h3>

        {lot.variety && (
          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mb-2">
            {lot.variety.name || lot.itemCategory}
          </p>
        )}

        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs mb-3">
          {lot.quantity && (
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Qty:</span>
              <span className="font-medium text-gray-700 dark:text-gray-300">{lot.quantity} kg</span>
            </div>
          )}
          {lot.origin && (
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Origin:</span>
              <span className="font-medium text-gray-700 dark:text-gray-300 truncate ml-1">{lot.origin}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-gray-500 dark:text-gray-400">Bids:</span>
            <span className="font-medium text-gray-700 dark:text-gray-300">{lot.bidsCount}</span>
          </div>
          {lot.moistureContent != null && (
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Moisture:</span>
              <span className="font-medium text-gray-700 dark:text-gray-300">{lot.moistureContent}%</span>
            </div>
          )}
        </div>

        <div className="flex items-end justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Current Price</p>
            <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
              Rs {(lot.currentPrice || lot.startingPrice).toLocaleString("en-IN")}
            </p>
          </div>
          <Link
            to={`/auction/${lot._id}`}
            className="px-4 py-2 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 transition-colors"
          >
            View & Bid
          </Link>
        </div>

        {lot.sellerName && (
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
            Seller: {lot.sellerName}
          </p>
        )}
      </div>
    </div>
  );
}
