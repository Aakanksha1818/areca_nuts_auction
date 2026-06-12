import { createContext, useContext, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { connectSocket, disconnectSocket, getSocket } from "../services/socket";

const SocketContext = createContext(null);

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const { user } = useSelector((state) => state.auth);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (user) {
      const socket = connectSocket();
      socket.on("connect", () => {
        setConnected(true);
        // Join user-specific room for personal notifications
        if (user.user?._id) {
          socket.emit("joinUser", user.user._id);
        }
      });
      socket.on("disconnect", () => setConnected(false));

      return () => {
        socket.off("connect");
        socket.off("disconnect");
        disconnectSocket();
        setConnected(false);
      };
    } else {
      disconnectSocket();
      setConnected(false);
    }
  }, [user]);

  return (
    <SocketContext.Provider value={{ socket: getSocket(), connected }}>
      {children}
    </SocketContext.Provider>
  );
};
