import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getNotifications, markAsRead, markAllRead } from "../api/notification.js";
import { useSocket } from "../context/SocketContext.jsx";
import { useSelector } from "react-redux";
import { IoNotificationsOutline, IoCheckmarkDone, IoTimeOutline } from "react-icons/io5";
import { RiAuctionLine, RiMoneyRupeeCircleLine, RiTimerLine } from "react-icons/ri";
import { AiOutlineTrophy } from "react-icons/ai";

const typeIcons = {
  outbid: <RiAuctionLine className="h-4 w-4 text-red-500" />,
  auction_won: <AiOutlineTrophy className="h-4 w-4 text-emerald-500" />,
  auction_ended: <IoTimeOutline className="h-4 w-4 text-amber-500" />,
  payment_received: <RiMoneyRupeeCircleLine className="h-4 w-4 text-blue-500" />,
  payment_released: <RiMoneyRupeeCircleLine className="h-4 w-4 text-emerald-500" />,
  auction_ending_soon: <RiTimerLine className="h-4 w-4 text-orange-500" />,
};

const timeAgo = (date) => {
  const seconds = Math.floor((Date.now() - new Date(date)) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
};

const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [liveNotifications, setLiveNotifications] = useState([]);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { socket } = useSocket();
  const { user } = useSelector((state) => state.auth);

  const { data } = useQuery({
    queryKey: ["notifications"],
    queryFn: getNotifications,
    staleTime: 30 * 1000,
    enabled: !!user,
  });

  // Listen for real-time notifications
  useEffect(() => {
    if (socket && user) {
      socket.on("newNotification", (notification) => {
        setLiveNotifications((prev) => [notification, ...prev]);
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
      });
      return () => {
        socket.off("newNotification");
      };
    }
  }, [socket, user, queryClient]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const markReadMutate = useMutation({
    mutationFn: (id) => markAsRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const markAllReadMutate = useMutation({
    mutationFn: markAllRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      setLiveNotifications([]);
    },
  });

  const notifications = data?.notifications || [];
  const unreadCount = (data?.unreadCount || 0) + liveNotifications.filter((n) => !n.read).length;

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      markReadMutate.mutate(notification._id);
    }
    if (notification.lot) {
      const lotId = typeof notification.lot === "object" ? notification.lot._id : notification.lot;
      navigate(`/auction/${lotId}`);
    }
    setIsOpen(false);
  };

  const allNotifications = [
    ...liveNotifications,
    ...notifications.filter(
      (n) => !liveNotifications.some((ln) => ln._id === n._id)
    ),
  ];

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        title="Notifications"
      >
        <IoNotificationsOutline className="h-5 w-5 text-gray-600 dark:text-gray-300" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full h-4.5 w-4.5 flex items-center justify-center min-w-[18px] px-1">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={() => markAllReadMutate.mutate()}
                className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 font-medium flex items-center gap-1"
              >
                <IoCheckmarkDone className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          {/* Notification List */}
          <div className="max-h-80 overflow-y-auto">
            {allNotifications.length === 0 ? (
              <div className="py-10 text-center">
                <IoNotificationsOutline className="h-8 w-8 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                <p className="text-sm text-gray-500 dark:text-gray-400">No notifications yet</p>
              </div>
            ) : (
              allNotifications.map((notification) => (
                <button
                  key={notification._id}
                  onClick={() => handleNotificationClick(notification)}
                  className={`w-full text-left px-4 py-3 flex items-start gap-3 border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${
                    !notification.read ? "bg-emerald-50/50 dark:bg-emerald-900/10" : ""
                  }`}
                >
                  {/* Icon */}
                  <div className={`mt-0.5 p-1.5 rounded-full flex-shrink-0 ${!notification.read ? "bg-white dark:bg-gray-700 shadow-sm" : "bg-gray-100 dark:bg-gray-700"}`}>
                    {typeIcons[notification.type] || typeIcons.outbid}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm leading-snug ${!notification.read ? "font-semibold text-gray-900 dark:text-white" : "font-medium text-gray-700 dark:text-gray-300"}`}>
                      {notification.title}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">
                      {notification.message}
                    </p>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">
                      {timeAgo(notification.createdAt)}
                    </p>
                  </div>

                  {/* Unread dot */}
                  {!notification.read && (
                    <div className="w-2 h-2 bg-emerald-500 rounded-full flex-shrink-0 mt-2" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
