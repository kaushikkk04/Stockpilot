import { Button } from "@/components/ui/button";
import { DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { store } from "@/State/Store";
import { transferMoney } from "@/State/Wallet/Action";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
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


const TransferForm = ({ onClose }) => {
  const dispatch = useDispatch();
  const { wallet } = useSelector((store) => store);

  const [formData, setFormData] = useState({
    amount: "",
    walletId: "",
    purpose: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    const success = await dispatch(
      transferMoney({
        jwt: localStorage.getItem("jwt"),
        walletId: formData.walletId,
        reqData: {
          amount: formData.amount,
          purpose: formData.purpose,
        },
      }),
    );

    if (success) {
      onClose?.();
    }
  };

  return (
    <div className="pt-10 space-y-5">
      <div>
        <h1 className="pb-1">Enter Amount</h1>
        <Input
          name="amount"
          onChange={handleChange}
          value={formData.amount}
          className="py-7"
          placeholder="Enter amount"
        />
      </div>

      <div>
        <h1 className="pb-1">Wallet Id</h1>
        <Input
          name="walletId"
          onChange={handleChange}
          value={formData.walletId}
          className="py-7"
          placeholder="Enter recipient wallet ID"
        />
      </div>

      <div>
        <h1 className="pb-1">purpose</h1>
        <Input
          name="purpose"
          onChange={handleChange}
          value={formData.purpose}
          className="py-7"
          placeholder="Reason for transfer"
        />
      </div>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            className="w-full py-7"
            disabled={
              !formData.amount ||
              Number(formData.amount) <= 0 ||
              Number(formData.amount) > Number(wallet.userWallet?.balance) ||
              !formData.walletId.trim() ||
              !formData.purpose.trim()
            }
          >
            Transfer
          </Button>
        </AlertDialogTrigger>

        <AlertDialogContent className="max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-bold text-center">
              Confirm Transfer
            </AlertDialogTitle>

            <AlertDialogDescription className="pt-4">
              <p className="text-base text-center">
                Are you sure you want to transfer this amount?
              </p>

              <div className="mt-6 rounded-lg border bg-slate-900 p-5 space-y-4">
                <div className="flex justify-between">
                  <span>Amount</span>
                  <span className="font-semibold">${formData.amount}</span>
                </div>

                <div className="flex justify-between">
                  <span>Recipient Wallet</span>
                  <span className="font-semibold">#{formData.walletId}</span>
                </div>

                <div className="flex justify-between">
                  <span>Reason</span>
                  <span className="font-semibold">
                    {formData.purpose || "-"}
                  </span>
                </div>
              </div>

              <p className="text-yellow-500 text-center mt-5">
                Please verify the wallet ID before confirming. This action
                cannot be undone.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter className="gap-3">
            <AlertDialogCancel className="bg-gray-700 text-white hover:bg-gray-600 border-none">
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={handleSubmit}
              className="!bg-blue-600 hover:!bg-blue-700 text-white border-0"
            >
              Confirm Transfer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default TransferForm;
