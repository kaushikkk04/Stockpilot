import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "@/State/Auth/Action";
import { getUserWallet } from "@/State/Wallet/Action";
import { getUserProfileDetails } from "@/State/UserProfile/Action";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { checkDeleteEligibility } from "@/State/Auth/Action";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

const ProfileDropdown = () => {
  const { auth, wallet, userProfile } = useSelector((store) => store);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [isDark, setIsDark] = useState(
    document.documentElement.classList.contains("dark"),
  );
  const containerRef = useRef(null);

  const jwt = localStorage.getItem("jwt");
  const profile = userProfile?.profile;
  const balance = wallet?.userWallet?.balance ?? 0;
  const [blockDialogOpen, setBlockDialogOpen] = useState(false);
  const [eligibilityInfo, setEligibilityInfo] = useState(null);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  useEffect(() => {
    if (jwt) {
      dispatch(getUserWallet(jwt));
      dispatch(getUserProfileDetails(jwt));
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isKycVerified = Boolean(
    profile?.panNumber &&
    profile?.dateOfBirth &&
    profile?.mobile &&
    profile?.country &&
    profile?.address &&
    profile?.city &&
    profile?.postcode,
  );

  const toggleTheme = () => {
    const nextIsDark = !isDark;
    document.documentElement.classList.toggle("dark", nextIsDark);
    localStorage.setItem("theme", nextIsDark ? "dark" : "light");
    setIsDark(nextIsDark);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate("/signin");
  };

  const initial = auth.user?.fullName
    ? auth.user.fullName[0].toUpperCase()
    : "?";

  return (
    <div className="relative" ref={containerRef}>
      <button onClick={() => setOpen((prev) => !prev)} className="rounded-full">
        <Avatar>
          <AvatarFallback>{initial}</AvatarFallback>
        </Avatar>
      </button>

      {open && (
        // Replace with this
        <div className="absolute right-0 mt-2 w-72 max-h-[80vh] overflow-y-auto bg-popover text-popover-foreground border rounded-lg shadow-lg z-50"> 
          <div className="p-4 flex items-center gap-3">
            <Avatar className="h-11 w-11">
              <AvatarFallback>{initial}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">
                {auth.user?.fullName}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {auth.user?.email}
              </p>
            </div>
          </div>

          <div className="px-4 pb-3">
            {isKycVerified ? (
              <span className="text-xs bg-green-600/25 text-green-400 px-2 py-1 rounded-full inline-flex items-center gap-1">
                KYC verified
              </span>
            ) : (
              <span className="text-xs bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded-full inline-flex items-center gap-1">
                Complete KYC
              </span>
            )}
          </div>

          <div className="border-t" />

          <div className="px-4 py-3 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              Wallet balance
            </span>
            <span className="text-base font-medium">
              $
              {Number(balance).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>

          <div className="border-t" />

          <div className="py-1">
            <button
              onClick={toggleTheme}
              className="w-full text-left px-4 py-2 text-sm flex items-center justify-between hover:bg-accent"
            >
              <span>Dark mode</span>
              <span
                className={`w-8 h-[18px] rounded-full relative transition-colors ${
                  isDark ? "bg-primary" : "bg-muted"
                }`}
              >
                <span
                  className={`absolute top-[2px] h-[14px] w-[14px] rounded-full bg-white transition-all ${
                    isDark ? "right-[2px]" : "left-[2px]"
                  }`}
                />
              </span>
            </button>

            <button
              onClick={() => {
                setOpen(false);
                navigate("/change-password");
              }}
              className="w-full text-left px-4 py-2 text-sm hover:bg-accent"
            >
              Change password
            </button>

            <button
              onClick={() => {
                setOpen(false);
                navigate("/help");
              }}
              className="w-full text-left px-4 py-2 text-sm hover:bg-accent"
            >
              Help and contact us
            </button>
          </div>

          <div className="border-t" />

          <div className="py-1">
            <button
              onClick={async () => {
                setOpen(false);
                const result = await dispatch(checkDeleteEligibility(jwt));
                if (result && !result.eligible) {
                  setEligibilityInfo(result);
                  setBlockDialogOpen(true);
                } else {
                  navigate("/delete-account");
                }
              }}
              className="w-full text-left px-4 py-2 text-sm text-destructive hover:bg-accent"
            >
              Delete account
            </button>

            <button
              onClick={() => {
                setOpen(false);
                setLogoutDialogOpen(true);
              }}
              className="w-full text-left px-4 py-2 text-sm hover:bg-accent"
            >
              Log out
            </button>
          </div>
        </div>
      )}

      <Dialog open={blockDialogOpen} onOpenChange={setBlockDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>You can't delete your account yet</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>
              Your account still holds{" "}
              {eligibilityInfo?.walletBalance > 0 && (
                <span className="text-foreground font-medium">
                  ${Number(eligibilityInfo.walletBalance).toFixed(2)} in your
                  wallet
                </span>
              )}
              {eligibilityInfo?.walletBalance > 0 &&
                eligibilityInfo?.assetCount > 0 &&
                " and "}
              {eligibilityInfo?.assetCount > 0 && (
                <span className="text-foreground font-medium">
                  {eligibilityInfo.assetCount} coin holding(s)
                </span>
              )}
              . Please withdraw your balance and sell your holdings before
              deleting your account.
            </p>
          </div>
          <DialogFooter className="gap-2">
            {eligibilityInfo?.walletBalance > 0 && (
              <Button
                variant="outline"
                onClick={() => {
                  setBlockDialogOpen(false);
                  navigate("/wallet");
                }}
              >
                Go to wallet
              </Button>
            )}
            {eligibilityInfo?.assetCount > 0 && (
              <Button
                onClick={() => {
                  setBlockDialogOpen(false);
                  navigate("/portfolio");
                }}
              >
                Go to portfolio
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl text-center">
              Confirm Logout
            </AlertDialogTitle>

            <AlertDialogDescription className="text-center pt-3">
              Are you sure you want to logout from your account?
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="gap-3">
            <AlertDialogCancel className="bg-gray-700 text-white hover:bg-gray-600 border-none">
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={handleLogout}
              className="!bg-red-600 hover:!bg-red-700 text-white"
            >
              Logout
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ProfileDropdown;
