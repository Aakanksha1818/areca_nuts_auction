import { useSelector } from "react-redux";
import LoadingScreen from "../components/LoadingScreen";
import Dashboard from "./Dashboard";
import { RiPlantLine } from "react-icons/ri";
import { Link } from "react-router";
import { AiOutlineThunderbolt, AiOutlineSafety, AiOutlineBarChart, AiOutlineClockCircle } from "react-icons/ai";

export const Landing = () => {
  const { user, loading } = useSelector((state) => state.auth);

  if (loading) return <LoadingScreen />;

  return (
    <div className="min-h-screen bg-white">
      {!user && <LandingPage />}
      {user && <Dashboard />}
    </div>
  );
};

const LandingPage = () => {
  const varieties = [
    { name: "White Supari (Safed)", price: 450, change: 2.3, origin: "Gujarat" },
    { name: "Red Supari (Lal)", price: 380, change: -1.1, origin: "Maharashtra" },
    { name: "Malabar Areca Nut", price: 580, change: 4.5, origin: "Kerala" },
    { name: "Dried Areca Nut (Chali)", price: 420, change: 0.8, origin: "Karnataka" },
    { name: "Swarnamukhi", price: 550, change: 3.2, origin: "Andhra Pradesh" },
    { name: "Roasted Areca Nut", price: 520, change: -0.5, origin: "Assam" },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-emerald-900 via-emerald-800 to-green-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-emerald-400 rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-20 w-96 h-96 bg-green-400 rounded-full blur-3xl"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-28">
          <div className="max-w-2xl">
            <div className="flex items-center space-x-2 mb-4">
              <RiPlantLine className="h-8 w-8 text-emerald-300" />
              <span className="text-emerald-300 font-semibold text-sm uppercase tracking-wider">ArecaBid</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              India's Premier<br />
              <span className="text-emerald-300">Areca Nut</span> Trading Platform
            </h1>
            <p className="text-lg text-emerald-100 mb-8 max-w-lg">
              Trade 12+ areca nut varieties with real-time bidding, live price updates, and secure transactions. Join thousands of traders today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/signup"
                className="px-8 py-3.5 bg-white text-emerald-900 font-semibold rounded-xl hover:bg-emerald-50 transition-colors text-center"
              >
                Start Trading
              </Link>
              <Link
                to="/about"
                className="px-8 py-3.5 border-2 border-emerald-400 text-emerald-100 font-semibold rounded-xl hover:bg-emerald-800 transition-colors text-center"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Live Prices Preview */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Live Market Prices</h2>
            <p className="text-gray-500">Real-time pricing across top areca nut varieties</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {varieties.map((v) => (
              <div key={v.name} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm">{v.name}</h3>
                    <p className="text-xs text-gray-500">{v.origin}</p>
                  </div>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${v.change >= 0 ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"}`}>
                    {v.change >= 0 ? "+" : ""}{v.change}%
                  </span>
                </div>
                <p className="text-2xl font-bold text-gray-900">Rs {v.price}</p>
                <p className="text-xs text-gray-400">per kg</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link
              to="/signup"
              className="text-emerald-600 hover:text-emerald-700 font-semibold text-sm hover:underline"
            >
              Sign up to see all 12 varieties and start bidding &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Why ArecaBid?</h2>
            <p className="text-gray-500">Built for serious areca nut traders</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: <AiOutlineThunderbolt className="h-8 w-8" />, title: "Real-Time Bidding", desc: "Live bid updates via WebSocket. Never miss an opportunity." },
              { icon: <AiOutlineBarChart className="h-8 w-8" />, title: "Price Charts", desc: "Track price trends with interactive charts for every variety." },
              { icon: <AiOutlineSafety className="h-8 w-8" />, title: "Secure Trading", desc: "JWT authentication, encrypted cookies, and role-based access." },
              { icon: <AiOutlineClockCircle className="h-8 w-8" />, title: "24/7 Market", desc: "Trade anytime. Set auctions and let the bids come to you." },
            ].map((f) => (
              <div key={f.title} className="text-center p-6 rounded-xl border border-gray-100 hover:border-emerald-200 hover:shadow-md transition-all">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-emerald-50 text-emerald-600 mb-4">
                  {f.icon}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-emerald-900 text-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Trading?</h2>
          <p className="text-emerald-200 mb-8">
            Join the platform trusted by areca nut traders across India. Create your free account in under a minute.
          </p>
          <Link
            to="/signup"
            className="inline-block px-8 py-3.5 bg-white text-emerald-900 font-semibold rounded-xl hover:bg-emerald-50 transition-colors"
          >
            Create Free Account
          </Link>
        </div>
      </section>
    </>
  );
};
