import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { withdrawalRequest } from "@/State/Withdrawal/Action";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const WithdrawalForm = ({ setWithdrawOpen }) => {
  const [amount, setAmount] = useState("");
  const dispatch = useDispatch();
  const { wallet, withdrawal } = useSelector((store) => store);

  const handleChange = (e) => {
    setAmount(e.target.value);
  };

  const handleSubmit = () => {
    if (!withdrawal.paymentDetails) {
      toast.error("Please add your payment details before withdrawing money.");
      return;
    }

    dispatch(
      withdrawalRequest({
        amount,
        jwt: localStorage.getItem("jwt"),
      }),
    ).then(() => {
      toast.success("Withdrawal request submitted successfully.");
      setWithdrawOpen(false);
    });
  };

  return (
    <div className="pt-6 sm:pt-10 space-y-5">
      <div className="flex justify-between items-center rounded-md bg-slate-900 text-lg sm:text-xl font-bold px-3 sm:px-5 py-4">
        <p>Available Balance</p>
        <p>${wallet.userWallet?.balance}</p>
      </div>

      <div className="flex flex-col items-center">
        <h1 className="mb-4">Enter Withdrawal amount</h1>

        <div className="flex items-center justify-center">
          <Input
            onChange={handleChange}
            value={amount}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            className="withdrawalInput py-7 border-none outline-none focus:outline-none px-0 text-2xl text-center"
            placeholder="Enter amount"
          />
        </div>
      </div>

      <div>
        <p className="pb-2">Transfer to</p>

        <div className="flex items-center gap-3 sm:gap-5 border px-3 sm:px-5 py-2 rounded-md">
          <img
            className="h-8 w-8 shrink-0"
            src="https://cdn-icons-png.flaticon.com/512/2830/2830284.png"
            alt=""
          />

          <div className="min-w-0">
            <p className="text-lg sm:text-xl font-bold truncate">
              {withdrawal?.paymentDetails?.bankName}
            </p>

            <p className="text-xs">
              {withdrawal?.paymentDetails?.accountNumber
                ? `${"*".repeat(
                    withdrawal.paymentDetails.accountNumber.length - 4,
                  )}${withdrawal.paymentDetails.accountNumber.slice(-4)}`
                : ""}
            </p>
          </div>
        </div>
      </div>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            className="w-full py-7 text-xl"
            disabled={
              !amount ||
              Number(amount) <= 0 ||
              Number(amount) > Number(wallet.userWallet?.balance) ||
              !withdrawal?.paymentDetails
            }
          >
            Withdraw
          </Button>
        </AlertDialogTrigger>

        <AlertDialogContent className="max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-bold text-center">
              Confirm Withdrawal
            </AlertDialogTitle>

            <AlertDialogDescription className="pt-4">
              <p className="text-base text-center">
                Are you sure you want to withdraw this amount?
              </p>

              <div className="mt-6 rounded-lg border bg-slate-900 p-5 space-y-4">
                <div className="flex justify-between">
                  <span>Amount</span>
                  <span className="font-semibold">${amount}</span>
                </div>

                <div className="flex justify-between">
                  <span>Bank</span>
                  <span className="font-semibold">
                    {withdrawal?.paymentDetails?.bankName}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Account</span>
                  <span className="font-semibold">
                    {withdrawal?.paymentDetails?.accountNumber
                      ? `${"*".repeat(
                          withdrawal.paymentDetails.accountNumber.length - 4,
                        )}${withdrawal.paymentDetails.accountNumber.slice(-4)}`
                      : ""}
                  </span>
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="gap-3">
            <AlertDialogCancel className="bg-gray-700 text-white hover:bg-gray-600 border-none">
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={handleSubmit}
              className="!bg-green-600 hover:!bg-green-700 text-white border-0"
            >
              Confirm Withdrawal
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default WithdrawalForm;