import { Link } from "react-router";
import { RiPlantLine } from "react-icons/ri";

export const About = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <div className="flex items-center space-x-3 mb-8">
            <RiPlantLine className="h-8 w-8 text-emerald-600" />
            <h1 className="text-3xl font-bold text-gray-900">
              About Areca<span className="text-emerald-600">Bid</span>
            </h1>
          </div>

          <div className="prose max-w-none text-gray-700 leading-relaxed space-y-6">
            <p className="text-lg">
              ArecaBid is India's premier real-time areca nut trading platform, connecting
              farmers, traders, and buyers across the country with live bidding and transparent pricing.
            </p>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Our Mission</h2>
              <p>
                To create a transparent, efficient, and accessible marketplace for areca nut trading.
                We empower farmers with direct market access and provide traders with real-time
                pricing data across 12+ areca nut varieties.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Platform Features</h2>
              <ul className="list-disc pl-6 space-y-2">
                <li><strong>12+ Areca Nut Varieties</strong> - From White Supari to Malabar Premium</li>
                <li><strong>Real-Time Bidding</strong> - Live price updates via WebSocket technology</li>
                <li><strong>Price Charts</strong> - Track historical price trends for every variety</li>
                <li><strong>Watchlist</strong> - Monitor your favorite varieties with live alerts</li>
                <li><strong>Portfolio Tracking</strong> - Track active bids, won auctions, and investments</li>
                <li><strong>Secure Trading</strong> - JWT authentication with encrypted cookies</li>
                <li><strong>Market Overview</strong> - Grow-app-style dashboard with live market data</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Varieties We Cover</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">
                {[
                  "White Supari", "Red Supari", "Roasted Areca Nut",
                  "Raw Areca Nut", "Dried Areca Nut", "Tender Areca Nut",
                  "Malabar Areca Nut", "Mangala", "Sumangala",
                  "Swarnamukhi", "Mohitnagar", "Hirehalli Dwarf"
                ].map((v) => (
                  <div key={v} className="bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2 text-sm text-emerald-800 font-medium">
                    {v}
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Technology Stack</h2>
              <p>
                Built with the MERN stack (MongoDB, Express, React, Node.js) with
                Socket.IO for real-time bidding, Recharts for price visualization,
                and Tailwind CSS for a responsive, modern interface.
              </p>
            </section>

            <div className="mt-10 pt-8 border-t border-gray-200 text-center">
              <p className="text-gray-600">
                Have questions?{" "}
                <Link to="/contact" className="text-emerald-600 hover:underline font-medium">
                  Contact us
                </Link>
                {" "}or{" "}
                <Link to="/signup" className="text-emerald-600 hover:underline font-medium">
                  create a free account
                </Link>
                {" "}to start trading.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
