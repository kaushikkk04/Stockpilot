import {
  ActivityLogIcon,
  BookmarkIcon,
  DashboardIcon,
  HomeIcon,
  PersonIcon,
} from "@radix-ui/react-icons";
import { Button } from "@/components/ui/button";
import { CreditCardIcon, LandmarkIcon, WalletIcon } from "lucide-react";
import { SheetClose } from "@/components/ui/sheet";
import { useNavigate, useLocation } from "react-router-dom";

const menu = [
  { name: "Home", path: "/", icon: <HomeIcon className="h-6 w-6" /> },
  {
    name: "Portfolio",
    path: "/portfolio",
    icon: <DashboardIcon className="h-6 w-6" />,
  },
  {
    name: "Watchlist",
    path: "/watchlist",
    icon: <BookmarkIcon className="h-6 w-6" />,
  },
  {
    name: "Activity",
    path: "/activity",
    icon: <ActivityLogIcon className="h-6 w-6" />,
  },
  {
    name: "Wallet",
    path: "/wallet",
    icon: <WalletIcon className="h-6 w-6" />,
  },
  {
    name: "Payment Details",
    path: "/payment-details",
    icon: <LandmarkIcon className="h-6 w-6" />,
  },
  {
    name: "Withdrawal",
    path: "/withdrawal",
    icon: <CreditCardIcon className="h-6 w-6" />,
  },
  {
    name: "Profile",
    path: "/profile",
    icon: <PersonIcon className="h-6 w-6" />,
  },
];

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="m-10 space-y-5">
      {menu.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <SheetClose className="w-full" key={item.name}>
            <Button
              variant={isActive ? "default" : "outline"}
              className={`flex items-center gap-5 py-6 w-full ${
                isActive ? "border-primary" : ""
              }`}
              onClick={() => navigate(item.path)}
            >
              <span className="w-8">{item.icon}</span>
              <p>{item.name}</p>
            </Button>
          </SheetClose>
        );
      })}
    </div>
  );
};

export default Sidebar;