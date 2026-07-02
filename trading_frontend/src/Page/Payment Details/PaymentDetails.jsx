import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import PaymentDetailsForm from "./PaymentDetailsForm";
import { useDispatch, useSelector } from "react-redux";
import { store } from "@/State/Store";
import { useEffect, useState } from "react";
import { getPaymentDetails } from "@/State/Withdrawal/Action";

const PaymentDetails = () => {
  const { withdrawal } = useSelector((store) => store);
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    dispatch(getPaymentDetails({ jwt: localStorage.getItem("jwt") }));
  }, []);

  return (
    <div className="px-4 sm:px-8 lg:px-20">
      <h1 className="text-2xl sm:text-3xl font-bold py-6 sm:py-10">Payment Details</h1>
      {withdrawal.paymentDetails ? (
        <Card>
          <CardHeader>
            <CardTitle>{withdrawal.paymentDetails.bankName}</CardTitle>
            <CardDescription>
              A/C No :{" "}
              {withdrawal?.paymentDetails?.accountNumber
                ? `${"*".repeat(
                    withdrawal.paymentDetails.accountNumber.length - 4,
                  )}${withdrawal.paymentDetails.accountNumber.slice(-4)}`
                : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <p className="w-32">A/C Holder</p>
              <p className="text-gray-400">
                : {withdrawal.paymentDetails.accountHolderName}
              </p>
            </div>

            <div className="flex items-center mt-2">
              <p className="w-32">IFSC</p>
              <p className="text-gray-400">
                : {withdrawal.paymentDetails.ifsc}
              </p>
            </div>

            <div className="mt-6">
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button>Edit Payment Details</Button>
                </DialogTrigger>

                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Edit Payment Details</DialogTitle>
                  </DialogHeader>

                  <PaymentDetailsForm
                    isEdit={true}
                    paymentDetails={withdrawal.paymentDetails}
                    onClose={() => setOpen(false)}
                  />
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Dialog>
          <DialogTrigger>
            <Button className="py-6">Add payment details</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Payment details</DialogTitle>
            </DialogHeader>
            <PaymentDetailsForm />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default PaymentDetails;