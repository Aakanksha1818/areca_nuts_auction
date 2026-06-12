import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/auth/authSlice";
import {
  MdOutlineCreate,
  MdOutlineDashboard,
  MdMenuOpen,
  MdOutlineAccountCircle,
  MdOutlineHome,
  MdAdminPanelSettings,
} from "react-icons/md";
import {
  IoCloseSharp,
  IoLogOutOutline,
} from "react-icons/io5";
import { RiAuctionLine, RiPlantLine } from "react-icons/ri";
import { AiOutlineHeart, AiOutlinePieChart } from "react-icons/ai";
import { BsCollection } from "react-icons/bs";
import { useTheme } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { AiOutlineSun, AiOutlineMoon } from "react-icons/ai";
import NotificationBell from "./NotificationBell";

export const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const { isDark, toggleTheme } = useTheme();
  const { language, t, changeLanguage } = useLanguage();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  return (
    <>
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <RiPlantLine className="h-7 w-7 text-emerald-600" />
              <span className="text-xl font-bold text-gray-900 dark:text-white">
                Areca<span className="text-emerald-600">Bid</span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-1">
              {(user ? getNavLinks(user.user.role) : navMenu).map((item) => (
                <NavLink
                  to={item.link}
                  key={item.link}
                  end={item.link === "/"}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? "text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/30"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-800"
                    }`
                  }
                >
                  {t(item.name.toLowerCase().replace(/\s+/g, ''))}
                </NavLink>
              ))}
            </nav>

            {/* Desktop Auth Buttons */}
            <div className="hidden md:flex items-center space-x-3">
              {/* Language Selector */}
              <select
                value={language}
                onChange={(e) => changeLanguage(e.target.value)}
                className="px-2 py-1.5 text-sm border border-gray-300 rounded-lg bg-white dark:bg-gray-800 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="en">English</option>
                <option value="kn">ಕನ್ನಡ</option>
                <option value="hi">हिंदी</option>
              </select>

              {/* Dark Mode Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {isDark ? (
                  <AiOutlineSun className="h-5 w-5 text-yellow-500" />
                ) : (
                  <AiOutlineMoon className="h-5 w-5 text-gray-600" />
                )}
              </button>

              {user ? (
                <div className="flex items-center space-x-3">
                  {/* Notification Bell */}
                  <NotificationBell />
                  <Link to="/profile" className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
                    <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center overflow-hidden">
                      {user.user.avatar ? (
                        <img src={user.user.avatar} alt={user.user.name} className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-emerald-700 font-semibold text-sm">
                          {user.user.name?.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-gray-500 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-50 transition-colors"
                    title="Sign out"
                  >
                    <IoLogOutOutline className="h-5 w-5" />
                  </button>
                </div>
              ) : (
                <LoginSignup />
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={toggleMenu}
              className="md:hidden text-gray-600 hover:text-gray-900 focus:outline-none p-1"
              aria-expanded={isMenuOpen}
              aria-label="Toggle menu"
            >
              <MdMenuOpen className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Overlay */}
      <div
        className={`fixed inset-0 bg-black/50 z-50 transition-opacity duration-300 ${
          isMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setIsMenuOpen(false)}
      />

      {/* Mobile Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-72 bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
          isMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex justify-between items-center p-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <RiPlantLine className="h-6 w-6 text-emerald-600" />
            <span className="text-lg font-bold text-gray-900">
              Areca<span className="text-emerald-600">Bid</span>
            </span>
          </div>
          <button
            onClick={() => setIsMenuOpen(false)}
            className="text-gray-600 hover:text-gray-900 focus:outline-none"
            aria-label="Close menu"
          >
            <IoCloseSharp className="h-6 w-6" />
          </button>
        </div>

        {user && (
          <div className="p-4 border-b border-gray-100 bg-gray-50">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center overflow-hidden">
                {user.user.avatar ? (
                  <img src={user.user.avatar} alt={user.user.name} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-emerald-700 font-semibold">
                    {user.user.name?.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div>
                <p className="font-medium text-gray-900 text-sm">{user.user.name}</p>
                <p className="text-xs text-gray-500 truncate">{user.user.email}</p>
              </div>
            </div>
          </div>
        )}

        <nav className="p-4">
          <ul className="space-y-1">
            {(user ? [...getNavLinks(user.user.role), ...mobileExtraLinks] : navMenu).map((item) => (
              <li key={item.link}>
                <NavLink
                  to={item.link}
                  end={item.link === "/"}
                  className={({ isActive }) =>
                    `flex items-center py-2.5 px-3 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? "text-emerald-700 bg-emerald-50"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                    }`
                  }
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.icon}
                  {item.name}
                </NavLink>
              </li>
            ))}
          </ul>

          {user ? (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <button
                className="flex items-center w-full py-2.5 px-3 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                onClick={() => { setIsMenuOpen(false); handleLogout(); }}
              >
                <IoLogOutOutline className="mr-3 h-5 w-5" />
                Sign out
              </button>
            </div>
          ) : (
            <div className="mt-6 pt-4 border-t border-gray-200 space-y-3">
              <Link
                to="/login"
                className="block w-full py-2.5 px-4 text-center text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm font-medium transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="block w-full py-2.5 px-4 text-center bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Sign up
              </Link>
            </div>
          )}
        </nav>
      </div>
    </>
  );
};

export const LoginSignup = () => {
  return (
    <>
      <Link
        to="/login"
        className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
      >
        Log in
      </Link>
      <Link
        to="/signup"
        className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium"
      >
        Sign up
      </Link>
    </>
  );
};

const navMenu = [
  { name: "Home", link: "/", icon: <MdOutlineHome className="mr-3 h-5 w-5" /> },
  { name: "About", link: "/about", icon: <MdOutlineAccountCircle className="mr-3 h-5 w-5" /> },
  { name: "Contact", link: "/contact", icon: <MdOutlineAccountCircle className="mr-3 h-5 w-5" /> },
];

const protectedNavLink = [
  { name: "Market", link: "/", icon: <MdOutlineDashboard className="mr-3 h-5 w-5" /> },
  { name: "Varieties", link: "/auction", icon: <BsCollection className="mr-3 h-5 w-5" /> },
  { name: "Create Lot", link: "/create", icon: <MdOutlineCreate className="mr-3 h-5 w-5" /> },
  { name: "Watchlist", link: "/watchlist", icon: <AiOutlineHeart className="mr-3 h-5 w-5" /> },
  { name: "Portfolio", link: "/portfolio", icon: <AiOutlinePieChart className="mr-3 h-5 w-5" /> },
];

const mobileExtraLinks = [
  { name: "My Lots", link: "/my-lots", icon: <RiAuctionLine className="mr-3 h-5 w-5" /> },
  { name: "Profile", link: "/profile", icon: <MdOutlineAccountCircle className="mr-3 h-5 w-5" /> },
];

const adminNavLink = [
  { name: "Admin Panel", link: "/admin", icon: <MdAdminPanelSettings className="mr-3 h-5 w-5" /> },
  { name: "Market", link: "/", icon: <MdOutlineDashboard className="mr-3 h-5 w-5" /> },
  { name: "Create Lot", link: "/create", icon: <MdOutlineCreate className="mr-3 h-5 w-5" /> },
  { name: "Varieties", link: "/auction", icon: <BsCollection className="mr-3 h-5 w-5" /> },
];

const getNavLinks = (userRole) => {
  if (userRole === "admin") return adminNavLink;
  return protectedNavLink;
};
