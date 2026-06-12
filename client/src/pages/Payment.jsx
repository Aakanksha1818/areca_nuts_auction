import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createOrder, verifyPayment, getPaymentStatus } from "../api/payment.js";
import { viewAuction } from "../api/auction.js";
import LoadingScreen from "../components/LoadingScreen.jsx";
import { useSelector } from "react-redux";
import { RiMoneyRupeeCircleLine, RiShieldCheckLine, RiCheckDoubleLine } from "react-icons/ri";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

const Payment = () => {
  const { lotId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useSelector((state) => state.auth);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [error, setError] = useState("");

  // Fetch auction details
  const { data: auction, isLoading: auctionLoading } = useQuery({
    queryKey: ["viewAuctions", lotId],
    queryFn: () => viewAuction(lotId),
    staleTime: 15 * 1000,
  });

  // Fetch existing payment
  const { data: existingPayment } = useQuery({
    queryKey: ["payment", lotId],
    queryFn: () => getPaymentStatus(lotId),
    staleTime: 10 * 1000,
    retry: false,
  });

  // Create order mutation
  const createOrderMutate = useMutation({
    mutationFn: () => createOrder(lotId),
    onSuccess: (orderData) => {
      launchRazorpay(orderData);
    },
    onError: (err) => {
      setError(err?.response?.data?.message || "Failed to create payment order");
    },
  });

  // Verify payment mutation
  const verifyMutate = useMutation({
    mutationFn: verifyPayment,
    onSuccess: () => {
      setPaymentStatus("success");
      queryClient.invalidateQueries({ queryKey: ["payment", lotId] });
      queryClient.invalidateQueries({ queryKey: ["viewAuctions", lotId] });
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
    },
    onError: () => {
      setPaymentStatus("failed");
    },
  });

  const launchRazorpay = (orderData) => {
    const options = {
      key: orderData.keyId,
      amount: orderData.amount,
      currency: orderData.currency,
      name: "ArecaBid",
      description: `Payment for ${orderData.lotName}`,
      order_id: orderData.orderId,
      handler: (response) => {
        verifyMutate.mutate({
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        });
      },
      prefill: {
        name: user?.user?.name || "",
        email: user?.user?.email || "",
      },
      theme: { color: "#059669" },
      modal: {
        ondismiss: () => setError("Payment cancelled"),
      },
    };

    try {
      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (response) => {
        setError(response.error.description || "Payment failed");
      });
      rzp.open();
    } catch (err) {
      setError("Razorpay checkout could not be loaded. Make sure Razorpay script is included.");
    }
  };

  if (auctionLoading) return <LoadingScreen />;

  // Already paid
  if (existingPayment && existingPayment.status !== "created") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <main className="max-w-2xl mx-auto px-4 py-12">
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 text-center shadow-lg">
            <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
              existingPayment.status === "released"
                ? "bg-emerald-100 dark:bg-emerald-900/30"
                : "bg-blue-100 dark:bg-blue-900/30"
            }`}>
              {existingPayment.status === "released" ? (
                <RiCheckDoubleLine className="h-8 w-8 text-emerald-600" />
              ) : (
                <RiShieldCheckLine className="h-8 w-8 text-blue-600" />
              )}
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {existingPayment.status === "released" ? "Payment Released" : "Payment Confirmed"}
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              {existingPayment.status === "released"
                ? "This transaction is complete."
                : "Your payment is held securely in escrow."}
            </p>
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 mb-6">
              <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                Rs {(existingPayment.amount / 100).toLocaleString("en-IN")}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {existingPayment.lot?.itemName || auction?.itemName}
              </p>
            </div>
            <div className="flex gap-3 justify-center">
              <Link to="/portfolio" className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium transition-colors">
                View Portfolio
              </Link>
              <Link to="/auction" className="px-6 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-sm font-medium transition-colors">
                Browse Lots
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <main className="max-w-2xl mx-auto px-4 py-12">
        <div className="mb-4">
          <Link to={`/auction/${lotId}`} className="text-sm text-gray-500 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400">
            &larr; Back to Auction
          </Link>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 shadow-lg">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mb-4">
              <RiMoneyRupeeCircleLine className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Complete Payment</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Pay securely to complete your purchase</p>
          </div>

          {/* Order Summary */}
          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-5 mb-6">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">Order Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Lot</span>
                <span className="font-medium text-gray-900 dark:text-white">{auction?.itemName}</span>
              </div>
              {auction?.quantity && (
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Quantity</span>
                  <span className="text-gray-900 dark:text-white">{auction.quantity} kg</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Seller</span>
                <span className="text-gray-900 dark:text-white">{auction?.seller?.name}</span>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-600 pt-2 mt-2 flex justify-between">
                <span className="font-semibold text-gray-900 dark:text-white">Total</span>
                <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  Rs {auction?.currentPrice?.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>

          {/* Escrow info */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <RiShieldCheckLine className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-blue-800 dark:text-blue-300">Escrow Protected</p>
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                  Your payment is held securely until you confirm delivery of the goods.
                </p>
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 text-red-700 dark:text-red-300 rounded-xl text-sm">
              {error}
            </div>
          )}

          {/* Success */}
          {paymentStatus === "success" && (
            <div className="text-center">
              <div className="mx-auto w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mb-4">
                <RiCheckDoubleLine className="h-8 w-8 text-emerald-600" />
              </div>
              <h2 className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mb-2">Payment Successful!</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">Your payment has been verified and held in escrow.</p>
              <Link to="/portfolio" className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium inline-block transition-colors">
                Go to Portfolio
              </Link>
            </div>
          )}

          {/* Pay Button */}
          {paymentStatus !== "success" && (
            <button
              onClick={() => createOrderMutate.mutate()}
              disabled={createOrderMutate.isPending || verifyMutate.isPending}
              className="w-full bg-gradient-to-r from-emerald-600 to-green-600 text-white py-3.5 px-4 rounded-xl hover:from-emerald-700 hover:to-green-700 transition-all font-semibold disabled:opacity-50 shadow-lg flex items-center justify-center gap-2"
            >
              {createOrderMutate.isPending || verifyMutate.isPending ? (
                <>
                  <AiOutlineLoading3Quarters className="h-5 w-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <RiMoneyRupeeCircleLine className="h-5 w-5" />
                  Pay Rs {auction?.currentPrice?.toLocaleString("en-IN")}
                </>
              )}
            </button>
          )}
        </div>
      </main>
    </div>
  );
};

export default Payment;
