document.documentElement.classList.add("dark");
import Navbar from "./Page/Navbar/Navbar";
import Home from "./Page/Home/Home";
import { Route, Routes } from "react-router-dom";
import Portfolio from "./Page/Portfolio/Portfolio";
import Activity from "./Page/Activity/Activity";
import Wallet from "./Page/Wallet/Wallet";
import Withdrawal from "./Page/Withdrawal/Withdrawal";
import PaymentDetails from "./Page/Payment Details/PaymentDetails";
import StockDetails from "./Page/Stock Details/StockDetails";
import Profile from "./Page/Profile/Profile";
import Watchlist from "./Page/Watchlist/Watchlist";
import SearchCoin from "./Page/Search/SearchCoin";
import NotFound from "./Page/NotFound/NotFound";
import Auth from "./Page/Auth/Auth";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { getUser } from "./State/Auth/Action";
import { Toaster } from "sonner";
import WithdrawalAdmin from "./Page/Admin/WithdrawalAdmin";
import ChangePassword from "./Page/ChangePassword/ChangePassword";
import DeleteAccount from "./Page/DeleteAccount/DeleteAccount";
import Help from "./Page/Help/Help";
import { useState } from "react";

function App() {
  const { auth } = useSelector((store) => store);

  const [checkingSession, setCheckingSession] = useState(true);
  const dispatch = useDispatch();

  useEffect(() => {
    const jwt = auth.jwt || localStorage.getItem("jwt");

    if (jwt) {
      dispatch(getUser(jwt)).finally(() => setCheckingSession(false));
    } else {
      setCheckingSession(false);
    }
  }, [auth.jwt, dispatch]);

  return (
    <div>
      <Toaster position="top-right" richColors />

      {checkingSession ? (
        <div className="flex items-center justify-center h-screen w-screen">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary" />
            <p className="text-muted-foreground text-sm">Loading...</p>
          </div>
        </div>
      ) : auth.user ? (
        auth.user.role === "ROLE_ADMIN" ? (
          <Routes>
            <Route path="/*" element={<WithdrawalAdmin />} />
          </Routes>
        ) : (
          <div>
            <Navbar />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/activity" element={<Activity />} />
              <Route path="/wallet" element={<Wallet />} />
              <Route path="/withdrawal" element={<Withdrawal />} />
              <Route path="/payment-details" element={<PaymentDetails />} />
              <Route path="/market/:id" element={<StockDetails />} />
              <Route path="/watchlist" element={<Watchlist />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/Search" element={<SearchCoin />} />
              <Route path="/*" element={<NotFound />} />
              <Route path="/change-password" element={<ChangePassword />} />
              <Route path="/delete-account" element={<DeleteAccount />} />
              <Route path="/help" element={<Help />} />
            </Routes>
          </div>
        )
      ) : (
        <Auth />
      )}
    </div>
  );
}

export default App;
