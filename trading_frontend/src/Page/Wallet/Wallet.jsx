import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  ReloadIcon,
  ShuffleIcon,
  UpdateIcon,
  UploadIcon,
} from "@radix-ui/react-icons";
import { CopyIcon, DollarSign, WalletIcon } from "lucide-react";
import TopUpForm from "./TopUpForm";
import WithdrawalForm from "./WithdrawalForm";
import TransferForm from "./TransferForm";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import {
  depositMoney,
  getUserWallet,
  getWalletTransactions,
} from "@/State/Wallet/Action";
import { store } from "@/State/Store";
import { useLocation, useNavigate } from "react-router-dom";
import { getPaymentDetails } from "@/State/Withdrawal/Action";
import { toast } from "sonner";

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

const Wallet = () => {
  const dispatch = useDispatch();
  const { wallet } = useSelector((store) => store);
  const query = useQuery();
  const orderId = query.get("order_id");
  const paymentId = query.get("payment_id");
  const razorpayPaymentId = query.get("razorpay_payment_id");
  const navigate = useNavigate();

  useEffect(() => {
    handleFetchUserWallet();
    handleFetchWalletTransaction();
    handleFetchPaymentDetails();
  }, []);

  useEffect(() => {
    if (orderId) {
      dispatch(
        depositMoney({
          jwt: localStorage.getItem("jwt"),
          orderId,
          paymentId: razorpayPaymentId || paymentId,
          navigate,
        }),
      );
    }
  }, [orderId, paymentId, razorpayPaymentId]);

  const handleFetchUserWallet = () => {
    dispatch(getUserWallet(localStorage.getItem("jwt")));
  };

  const handleCopyWalletId = async () => {
    try {
      await navigator.clipboard.writeText(
        wallet?.userWallet?.walletId?.toString()
      );

      toast.success("Wallet ID copied to clipboard!");
    } catch (error) {
      toast.error("Failed to copy Wallet ID.");
    }
  };

  const handleFetchWalletTransaction = () => {
    dispatch(getWalletTransactions(localStorage.getItem("jwt")));
  };

  const handleFetchPaymentDetails = () => {
    dispatch(
      getPaymentDetails({
        jwt: localStorage.getItem("jwt"),
      }),
    );
  };

  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);


  return (
    <div className="flex flex-col items-center px-3 sm:px-0">
      <div className="pt-6 sm:pt-10 w-full lg:w-[60%]">
        <Card>
          <CardHeader className="pb-9">
            <div className="flex justify-between items-center gap-3">
              <div className="flex items-center gap-3 sm:gap-5 min-w-0">
                <WalletIcon size={30} className="shrink-0" />
                <div className="min-w-0">
                  <CardTitle className="text-xl sm:text-2xl">
                    My Wallet
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <p className="text-gray-200 text-sm truncate">
                      #{wallet?.userWallet?.walletId}
                    </p>
                    <CopyIcon
                      className="cursor-pointer hover:text-slate-300 shrink-0"
                      size={12}
                      onClick={handleCopyWalletId}
                    />
                  </div>
                </div>
              </div>

              <ReloadIcon
                onClick={handleFetchUserWallet}
                className="w-6 h-6 cursor-pointer hover:text-gray-400 shrink-0"
              />
            </div>
          </CardHeader>

          <CardContent>
            <div className="flex items-center">
              <DollarSign />
              <span className="text-2xl font-semibold">
                {wallet?.userWallet?.balance}
              </span>
            </div>

            <div className="flex gap-3 sm:gap-7 mt-5 justify-center sm:justify-start">
              <Dialog>
                <DialogTrigger>
                  <div className="h-20 w-20 sm:h-24 sm:w-24 hover:text-gray-400 cursor-pointer flex flex-col items-center justify-center rounded-md shadow-slate-800 shadow-md">
                    <UploadIcon />
                    <span className="text-xs sm:text-sm mt-2 text-center">
                      Add Money
                    </span>
                  </div>
                </DialogTrigger>

                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Top up your wallet</DialogTitle>
                  </DialogHeader>

                  <TopUpForm />
                </DialogContent>
              </Dialog>

              <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
                <DialogTrigger>
                  <div className="h-20 w-20 sm:h-24 sm:w-24 hover:text-gray-400 cursor-pointer flex flex-col items-center justify-center rounded-md shadow-slate-800 shadow-md">
                    <UploadIcon />
                    <span className="text-xs sm:text-sm mt-2 text-center">
                      Withdrawal
                    </span>
                  </div>
                </DialogTrigger>

                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Request Withdrawal</DialogTitle>
                  </DialogHeader>

                  <WithdrawalForm setWithdrawOpen={setWithdrawOpen} />
                </DialogContent>
              </Dialog>

              <Dialog open={transferOpen} onOpenChange={setTransferOpen}>
                <DialogTrigger>
                  <div className="h-20 w-20 sm:h-24 sm:w-24 hover:text-gray-400 cursor-pointer flex flex-col items-center justify-center rounded-md shadow-slate-800 shadow-md">
                    <ShuffleIcon />
                    <span className="text-xs sm:text-sm mt-2 text-center">
                      Transfer
                    </span>
                  </div>
                </DialogTrigger>

                <DialogContent>
                  <DialogHeader>
                    <DialogTitle className="text-center text-xl">
                      Transfer to other wallet
                    </DialogTitle>
                  </DialogHeader>

                  <TransferForm onClose={() => setTransferOpen(false)} />
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>

        <div className="py-5 pt-10">
          <div className="flex gap-2 items-center pb-5">
            <h1 className="text-xl sm:text-2xl font-semibold">History</h1>

            <UpdateIcon
              onClick={handleFetchWalletTransaction}
              className="h-7 w-7 p-0 cursor-pointer hover:text-gray-400"
            />
          </div>

          <div className="space-y-5">
            {wallet.loading ? (
              <div className="flex justify-center items-center h-[200px]">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary" />
              </div>
            ) : (
              [...(wallet?.transactions || [])].reverse().map((item, i) => (
                <div key={i}>
                  <Card className="px-3 sm:px-5 py-3">
                    <div className="flex justify-between items-center gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar
                          onClick={handleFetchWalletTransaction}
                          className="shrink-0"
                        >
                          <AvatarFallback>
                            <ShuffleIcon />
                          </AvatarFallback>
                        </Avatar>

                        <div className="font-medium min-w-0">
                          <h1 className="truncate">
                            {item.type || item.purpose}
                          </h1>
                          <p className="text-sm text-gray-500">
                            {item.date}
                          </p>
                        </div>
                      </div>

                      <p
                        className={`text-base sm:text-lg font-semibold shrink-0 ${
                          item.type === "BUY_ASSET" ||
                          item.type === "WITHDRAWAL" ||
                          item.type === "TRANSFER"
                            ? "text-red-500"
                            : "text-green-500"
                        }`}
                      >
                        {item.type === "BUY_ASSET" ||
                        item.type === "WITHDRAWAL" ||
                        item.type === "TRANSFER"
                          ? "-"
                          : "+"}
                        ${item.amount}
                      </p>
                    </div>
                  </Card>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Wallet;