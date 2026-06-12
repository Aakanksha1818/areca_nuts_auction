import Error from "../Error";
import { ViewAuction } from "../pages/ViewAuction";
import { MainLayout } from "../layout/MainLayout";
import { AuctionList } from "../pages/AuctionList";
import { CreateAuction } from "../pages/CreateAuction";
import { MyAuction } from "../pages/MyAuction";
import VarietyDetail from "../pages/VarietyDetail";
import Watchlist from "../pages/Watchlist";
import Portfolio from "../pages/Portfolio";
import Profile from "../pages/Profile";
import Privacy from "../pages/Privacy";
import Payment from "../pages/Payment";

export const protectedRoutes = [
  {
    path: "/",
    element: <MainLayout />,
    errorElement: <Error />,
    children: [
      {
        path: "auction",
        element: <AuctionList />,
        errorElement: <Error />,
      },
      {
        path: "my-lots",
        element: <MyAuction />,
        errorElement: <Error />,
      },
      {
        path: "create",
        element: <CreateAuction />,
        errorElement: <Error />,
      },
      {
        path: "auction/:id",
        element: <ViewAuction />,
        errorElement: <Error />,
      },
      {
        path: "variety/:id",
        element: <VarietyDetail />,
        errorElement: <Error />,
      },
      {
        path: "watchlist",
        element: <Watchlist />,
        errorElement: <Error />,
      },
      {
        path: "portfolio",
        element: <Portfolio />,
        errorElement: <Error />,
      },
      {
        path: "profile",
        element: <Profile />,
        errorElement: <Error />,
      },
      {
        path: "privacy",
        element: <Privacy />,
        errorElement: <Error />,
      },
      {
        path: "payment/:lotId",
        element: <Payment />,
        errorElement: <Error />,
      },
      // Keep old route as redirect
      {
        path: "myauction",
        element: <MyAuction />,
        errorElement: <Error />,
      },
    ],
  },
];
