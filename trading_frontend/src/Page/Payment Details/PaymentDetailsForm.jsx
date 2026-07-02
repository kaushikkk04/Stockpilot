import { Button } from "@/components/ui/button";
import { DialogClose } from "@/components/ui/dialog";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  addPaymentDetails,
  updatePaymentDetails,
} from "@/State/Withdrawal/Action";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { useEffect } from "react";

const PaymentDetailsForm = ({ isEdit = false, paymentDetails, onClose }) => {
  const dispatch = useDispatch();
  const form = useForm({
    resolver: "",
    defaultValues: {
      accountHolderName: paymentDetails?.accountHolderName || "",
      ifsc: paymentDetails?.ifsc || "",
      accountNumber: paymentDetails?.accountNumber || "",
      confirmAccountNumber: paymentDetails?.accountNumber || "",
      bankName: paymentDetails?.bankName || "",
    },
  });

  useEffect(() => {
    if (paymentDetails) {
      form.reset({
        accountHolderName: paymentDetails.accountHolderName,
        ifsc: paymentDetails.ifsc,
        accountNumber: paymentDetails.accountNumber,
        confirmAccountNumber: paymentDetails.accountNumber,
        bankName: paymentDetails.bankName,
      });
    }
  }, [paymentDetails, form]);
  const watchedFields = form.watch();

  const isFormValid =
    watchedFields.accountHolderName.trim() !== "" &&
    watchedFields.ifsc.trim() !== "" &&
    watchedFields.accountNumber.trim() !== "" &&
    watchedFields.confirmAccountNumber.trim() !== "" &&
    watchedFields.bankName.trim() !== "" &&
    watchedFields.accountNumber === watchedFields.confirmAccountNumber;

  const onSubmit = (data) => {

    if (isEdit) {
      dispatch(
        updatePaymentDetails({
          paymentDetails: data,
          jwt: localStorage.getItem("jwt"),
        }),
      );
      onClose?.();
    } else {
      dispatch(
        addPaymentDetails({
          paymentDetails: data,
          jwt: localStorage.getItem("jwt"),
        }),
      );
    }
  };

  return (
    <div className="px-2 sm:px-10 py-2">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="accountHolderName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Account Holder Name</FormLabel>

                <FormControl>
                  <Input
                    //   name = "accountHolderName"
                    className="border w-full border-gray-700 p-5"
                    placeholder="Enter account holder name"
                    {...field}
                  />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="ifsc"
            render={({ field }) => (
              <FormItem>
                <FormLabel>IFSC Code</FormLabel>

                <FormControl>
                  <Input
                    //   name = "ifsc"
                    className="border w-full border-gray-700 p-5"
                    placeholder="Enter IFSC code"
                    {...field}
                  />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="accountNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Account Number</FormLabel>

                <FormControl>
                  <Input
                    className="border w-full border-gray-700 p-5"
                    placeholder="Enter account number"
                    {...field}
                  />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="confirmAccountNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Confirm Account Number</FormLabel>

                <FormControl>
                  <Input
                    className="border w-full border-gray-700 p-5"
                    placeholder="Re-enter account number"
                    {...field}
                  />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="bankName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bank Name</FormLabel>

                <FormControl>
                  <Input
                    className="border w-full border-gray-700 p-5"
                    placeholder="Enter bank name"
                    {...field}
                  />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />
          {/* <DialogClose className="w-full"> */}
          <Button
            type="submit"
            disabled={!isFormValid}
            className="w-full py-5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isEdit ? "Update Details" : "Save Details"}
          </Button>
          {/* </DialogClose> */}
        </form>
      </Form>
    </div>
  );
};

export default PaymentDetailsForm;