import { AiOutlineArrowUp, AiOutlineArrowDown } from "react-icons/ai";

export default function PriceTicker({ varieties = [] }) {
  if (!varieties.length) return null;

  // Duplicate items for infinite scroll effect
  const items = [...varieties, ...varieties];

  return (
    <div className="bg-gray-900 text-white overflow-hidden border-b border-gray-800">
      <div className="ticker-animate flex whitespace-nowrap py-2">
        {items.map((v, i) => {
          const isUp = (v.change24h || 0) >= 0;
          const price = v.avgPrice || v.basePrice;
          return (
            <div
              key={`${v._id}-${i}`}
              className="inline-flex items-center space-x-2 px-4 border-r border-gray-800 last:border-r-0"
            >
              <span className="text-xs font-medium text-gray-300">{v.name}</span>
              <span className="text-xs font-bold text-white">
                Rs {price.toLocaleString("en-IN")}
              </span>
              <span
                className={`inline-flex items-center text-xs font-semibold ${
                  isUp ? "text-emerald-400" : "text-red-400"
                }`}
              >
                {isUp ? <AiOutlineArrowUp className="h-3 w-3 mr-0.5" /> : <AiOutlineArrowDown className="h-3 w-3 mr-0.5" />}
                {Math.abs(v.change24h || 0).toFixed(1)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
