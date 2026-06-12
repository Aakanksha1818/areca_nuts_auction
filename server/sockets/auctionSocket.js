const auctionSocket = (io) => {
  // Store io instance for use in controllers
  auctionSocket.io = io;

  io.on("connection", (socket) => {
    console.log(`Client connected: ${socket.id}`);

    socket.on("joinLot", (lotId) => {
      socket.join(`lot:${lotId}`);
      console.log(`Client ${socket.id} joined lot:${lotId}`);
    });

    socket.on("leaveLot", (lotId) => {
      socket.leave(`lot:${lotId}`);
    });

    socket.on("joinVariety", (varietyId) => {
      socket.join(`variety:${varietyId}`);
    });

    socket.on("leaveVariety", (varietyId) => {
      socket.leave(`variety:${varietyId}`);
    });

    socket.on("joinUser", (userId) => {
      socket.join(`user:${userId}`);
      console.log(`Client ${socket.id} joined user:${userId}`);
    });

    socket.on("disconnect", () => {
      console.log(`Client disconnected: ${socket.id}`);
    });
  });
};

// Helper function to emit bid updates
export const emitBidUpdate = (lotId, bidData) => {
  if (auctionSocket.io) {
    auctionSocket.io.to(`lot:${lotId}`).emit("newBid", bidData);
    // Also emit to variety room for price ticker updates
    if (bidData.variety) {
      auctionSocket.io.to(`variety:${bidData.variety}`).emit("priceUpdate", {
        varietyId: bidData.variety,
        newPrice: bidData.currentPrice,
        lotId,
      });
    }
  }
};

// Helper function to emit auction status updates
export const emitAuctionStatus = (lotId, statusData) => {
  if (auctionSocket.io) {
    auctionSocket.io.to(`lot:${lotId}`).emit("auctionStatus", statusData);
  }
};

export default auctionSocket;
