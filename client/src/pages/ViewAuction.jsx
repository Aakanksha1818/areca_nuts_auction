import { useState, useRef, useEffect } from "react";
import { useParams, Link } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { placeBid, viewAuction } from "../api/auction.js";
import { useSelector } from "react-redux";
import { useSocket } from "../context/SocketContext.jsx";
import LoadingScreen from "../components/LoadingScreen.jsx";
import { useLanguage } from "../context/LanguageContext";
import { RiPlantLine, RiTimerLine, RiMoneyRupeeCircleLine } from "react-icons/ri";
import { AiOutlineClockCircle, AiOutlineThunderbolt, AiOutlineTrophy } from "react-icons/ai";
import { MdVerified } from "react-icons/md";

export const ViewAuction = () => {
  const { id } = useParams();
  const { user } = useSelector((state) => state.auth);
  const { socket } = useSocket();
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const inputRef = useRef();
  const [liveBids, setLiveBids] = useState([]);
  const [bidSuccess, setBidSuccess] = useState("");
  const [bidError, setBidError] = useState("");
  const [countdown, setCountdown] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["viewAuctions", id],
    queryFn: () => viewAuction(id),
    staleTime: 15 * 1000,
  });

  // Countdown timer
  useEffect(() => {
    if (!data?.itemEndDate) return;
    
    const updateCountdown = () => {
      const now = new Date();
      const end = new Date(data.itemEndDate);
      const diff = end - now;
      
      if (diff <= 0) {
        setCountdown("Auction Ended");
        return;
      }
      
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      
      if (hours > 24) {
        const days = Math.floor(hours / 24);
        setCountdown(`${days}d ${hours % 24}h left`);
      } else {
        setCountdown(`${hours}h ${minutes}m ${seconds}s left`);
      }
    };
    
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [data?.itemEndDate]);
  useEffect(() => {
    if (socket && id) {
      socket.emit("joinLot", id);

      socket.on("bidPlaced", (bidData) => {
        if (bidData.lotId === id) {
          setLiveBids((prev) => [bidData, ...prev]);
          queryClient.invalidateQueries({ queryKey: ["viewAuctions", id] });
        }
      });

      return () => {
        socket.emit("leaveLot", id);
        socket.off("bidPlaced");
      };
    }
  }, [socket, id, queryClient]);

  const placeBidMutate = useMutation({
    mutationFn: ({ bidAmount, id }) => placeBid({ bidAmount, id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["viewAuctions"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      if (inputRef.current) inputRef.current.value = "";
      setBidSuccess("✅ Bid placed successfully!");
      setBidError("");
      setTimeout(() => setBidSuccess(""), 3000);
    },
    onError: (error) => {
      setBidError(error?.response?.data?.message || "Failed to place bid");
      setBidSuccess("");
      setTimeout(() => setBidError(""), 3000);
    }
  });

  if (isLoading) return <LoadingScreen />;

  const handleBidSubmit = (e) => {
    e.preventDefault();
    setBidError("");
    const bidAmount = Number(e.target.bidAmount.value.trim());
    if (!bidAmount || bidAmount < minBid) {
      setBidError(`Bid must be at least Rs ${minBid.toLocaleString('en-IN')}`);
      return;
    }
    placeBidMutate.mutate({ bidAmount, id });
  };

  const daysLeft = Math.ceil(
    Math.max(0, new Date(data.itemEndDate) - new Date()) / (1000 * 60 * 60 * 24)
  );
  const hoursLeft = Math.ceil(
    Math.max(0, new Date(data.itemEndDate) - new Date()) / (1000 * 60 * 60)
  );
  const isActive = new Date(data.itemEndDate) > new Date();
  const minBid = Math.max(data.currentPrice, data.startingPrice) + 1;
  const maxBid = Math.max(data.currentPrice, data.startingPrice) + 100;

  const gradeColors = {
    Premium: "bg-amber-100 text-amber-800",
    "Grade A": "bg-emerald-100 text-emerald-800",
    "Grade B": "bg-blue-100 text-blue-800",
    "Grade C": "bg-gray-100 text-gray-700",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <div className="mb-4">
          <Link to="/auction" className="text-sm text-gray-500 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400">&larr; Back to Lots</Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image */}
          <div>
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-lg">
              <img
                src={data.itemPhoto || "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600&q=80"}
                alt={data.itemName}
                className="w-full aspect-square object-cover"
              />
            </div>
          </div>

          {/* Details */}
          <div className="space-y-5">
            {/* Tags */}
            <div className="flex flex-wrap items-center gap-2">
              {data.grade && (
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${gradeColors[data.grade] || "bg-gray-100 text-gray-700"}`}>
                  {data.grade}
                </span>
              )}
              <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-medium">
                {data.itemCategory}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${isActive ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"}`}>
                {isActive ? "Active" : "Ended"}
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{data.itemName}</h1>
            <p className="text-gray-600 text-sm leading-relaxed">{data.itemDescription}</p>

            {/* Lot Info Grid */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="grid grid-cols-2 gap-4">
                {data.quantity && (
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Quantity</p>
                    <p className="font-semibold text-gray-900">{data.quantity} kg</p>
                  </div>
                )}
                {data.origin && (
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Origin</p>
                    <p className="font-semibold text-gray-900">{data.origin}</p>
                  </div>
                )}
                {data.moistureContent != null && (
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Moisture</p>
                    <p className="font-semibold text-gray-900">{data.moistureContent}%</p>
                  </div>
                )}
                {data.harvestDate && (
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Harvest Date</p>
                    <p className="font-semibold text-gray-900">{new Date(data.harvestDate).toLocaleDateString()}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Pricing */}
            <div className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-750 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg">
              {/* Live Countdown */}
              <div className="mb-4 p-3 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 rounded-xl border border-red-200 dark:border-red-800">
                <div className="flex items-center gap-2">
                  <RiTimerLine className="h-5 w-5 text-red-600 dark:text-red-400 animate-pulse" />
                  <span className="text-sm font-semibold text-red-700 dark:text-red-300">Live Auction - </span>
                  <span className="text-lg font-bold text-red-600 dark:text-red-400 font-mono">{countdown}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Starting Price</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">Rs {data.startingPrice?.toLocaleString("en-IN")}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Current Price</p>
                  <div className="flex items-center gap-2">
                    <RiMoneyRupeeCircleLine className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
                    <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">Rs {data.currentPrice?.toLocaleString("en-IN")}</p>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Total Bids</p>
                  <div className="flex items-center gap-2">
                    <AiOutlineThunderbolt className="h-5 w-5 text-amber-600" />
                    <p className="font-semibold text-gray-900 dark:text-white text-lg">{data.bids.length}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Min Bid</p>
                  <p className="font-semibold text-emerald-600 dark:text-emerald-400 text-lg">Rs {minBid?.toLocaleString("en-IN")}</p>
                </div>
              </div>
            </div>

            {/* Bid Form */}
            {data.seller._id !== user.user._id && isActive && (
              <div className="bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 rounded-2xl border-2 border-emerald-300 dark:border-emerald-700 p-6 shadow-lg">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <AiOutlineThunderbolt className="h-5 w-5 text-emerald-600" />
                  Place Your Bid
                </h3>
                
                {/* Success/Error Messages */}
                {bidSuccess && (
                  <div className="mb-4 p-3 bg-green-100 dark:bg-green-900/30 border border-green-300 dark:border-green-700 text-green-700 dark:text-green-300 rounded-xl text-sm font-medium animate-pulse">
                    {bidSuccess}
                  </div>
                )}
                {bidError && (
                  <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 text-red-700 dark:text-red-300 rounded-xl text-sm font-medium">
                    {bidError}
                  </div>
                )}
                
                <form onSubmit={handleBidSubmit} className="space-y-3">
                  <div>
                    <label htmlFor="bidAmount" className="block text-xs text-gray-600 dark:text-gray-300 mb-1.5 font-medium">
                      Bid Amount (Rs)
                    </label>
                    <input
                      type="number"
                      name="bidAmount"
                      id="bidAmount"
                      ref={inputRef}
                      min={minBid}
                      max={maxBid}
                      className="w-full px-4 py-3 border-2 border-emerald-300 dark:border-emerald-700 rounded-xl text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white dark:bg-gray-800 dark:text-white"
                      placeholder={`Rs ${minBid.toLocaleString("en-IN")}`}
                      required
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                      Min: Rs {minBid.toLocaleString('en-IN')} | Max: Rs {maxBid.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={placeBidMutate.isPending}
                    className="w-full bg-gradient-to-r from-emerald-600 to-green-600 text-white py-3.5 px-4 rounded-xl hover:from-emerald-700 hover:to-green-700 transition-all font-semibold disabled:opacity-50 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  >
                    {placeBidMutate.isPending ? "⏳ Placing Bid..." : "🚀 Place Bid Now"}
                  </button>
                </form>
              </div>
            )}

            {/* Winner Payment CTA */}
            {!isActive && data.winner && data.winner._id === user.user._id && (
              <div className="bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 rounded-2xl border-2 border-emerald-300 dark:border-emerald-700 p-6 shadow-lg">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-full">
                    <AiOutlineTrophy className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-emerald-700 dark:text-emerald-300">You Won This Auction!</h3>
                    <p className="text-sm text-emerald-600 dark:text-emerald-400">Winning bid: Rs {data.currentPrice?.toLocaleString("en-IN")}</p>
                  </div>
                </div>
                {data.status === "paid" || data.status === "delivered" ? (
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                    <p className="text-sm font-medium text-blue-700 dark:text-blue-300">
                      {data.status === "delivered" ? "Transaction complete!" : "Payment confirmed - funds held in escrow."}
                    </p>
                  </div>
                ) : (
                  <Link
                    to={`/payment/${data._id}`}
                    className="block w-full text-center bg-gradient-to-r from-emerald-600 to-green-600 text-white py-3.5 px-4 rounded-xl hover:from-emerald-700 hover:to-green-700 transition-all font-semibold shadow-lg hover:shadow-xl"
                  >
                    Pay Now - Rs {data.currentPrice?.toLocaleString("en-IN")}
                  </Link>
                )}
              </div>
            )}

            {/* Ended but not winner */}
            {!isActive && !data.winner && (
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl border border-gray-200 dark:border-gray-600 p-6 text-center">
                <p className="text-gray-500 dark:text-gray-400 font-medium">This auction ended with no bids</p>
              </div>
            )}

            {/* Seller */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Seller</p>
              <p className="font-semibold text-gray-900">{data.seller.name}</p>
            </div>
          </div>
        </div>

        {/* Bid History */}
        <div className="mt-10">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Bid History</h2>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            {data.bids.length === 0 && liveBids.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-sm">
                No bids yet. Be the first to bid!
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {/* Live bids from socket */}
                {liveBids.map((bid, i) => (
                  <div key={`live-${i}`} className="p-4 flex justify-between items-center bg-emerald-50 flash-up">
                    <div>
                      <p className="font-medium text-gray-900 text-sm">New Bid</p>
                      <p className="text-xs text-gray-500">Just now</p>
                    </div>
                    <p className="text-lg font-bold text-emerald-600">
                      Rs {bid.bidAmount?.toLocaleString("en-IN") || bid.currentPrice?.toLocaleString("en-IN")}
                    </p>
                  </div>
                ))}
                {/* Existing bids */}
                {data.bids.map((bid, index) => (
                  <div key={index} className="p-4 flex justify-between items-center">
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{bid.bidder?.name || "Anonymous"}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(bid.bidTime).toLocaleDateString()} at {new Date(bid.bidTime).toLocaleTimeString()}
                      </p>
                    </div>
                    <p className="text-lg font-semibold text-emerald-600">
                      Rs {bid.bidAmount?.toLocaleString("en-IN")}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
