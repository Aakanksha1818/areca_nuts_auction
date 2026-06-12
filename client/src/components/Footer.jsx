import { Link } from "react-router";
import { RiPlantLine } from "react-icons/ri";

export const Footer = () => {
  return (
    <footer className="bg-gray-900 py-10">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <RiPlantLine className="h-6 w-6 text-emerald-400" />
              <h3 className="text-xl font-bold text-white">
                Areca<span className="text-emerald-400">Bid</span>
              </h3>
            </div>
            <p className="text-gray-400 text-sm max-w-xs">
              India's premier real-time areca nut trading platform. Trade 12+ varieties with live pricing.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-6">
            <div>
              <h4 className="text-white text-sm font-semibold mb-2">Platform</h4>
              <div className="flex flex-col space-y-1">
                <Link to="/auction" className="text-gray-400 hover:text-emerald-400 text-sm transition-colors">
                  Varieties
                </Link>
                <Link to="/create" className="text-gray-400 hover:text-emerald-400 text-sm transition-colors">
                  Create Lot
                </Link>
                <Link to="/about" className="text-gray-400 hover:text-emerald-400 text-sm transition-colors">
                  About
                </Link>
              </div>
            </div>
            <div>
              <h4 className="text-white text-sm font-semibold mb-2">Legal</h4>
              <div className="flex flex-col space-y-1">
                <Link to="/legal" className="text-gray-400 hover:text-emerald-400 text-sm transition-colors">
                  Terms
                </Link>
                <Link to="/contact" className="text-gray-400 hover:text-emerald-400 text-sm transition-colors">
                  Contact
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-6 text-center">
          <p className="text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} ArecaBid. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
