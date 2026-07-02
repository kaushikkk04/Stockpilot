import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useDispatch } from "react-redux";
import { paymentHandler } from "@/State/Wallet/Action";

const TopUpForm = () => {
  const [amount, setAmount] = useState();
  const [paymentMethod, setPaymentMethod] = useState("RAZORPAY");
  const dispatch = useDispatch();

  const handlePaymentMethodChange = (value) => {
    setPaymentMethod(value);
  };

  const handleChange = (e) => {
    setAmount(e.target.value);
  };

  const handleSubmit = () => {
    dispatch(
      paymentHandler({
        jwt: localStorage.getItem("jwt"),
        paymentMethod,
        amount,
      }),
    );
  };

  return (
    <div className="pt-5 space-y-5">
      <div>
        <h1 className="pb-1">Enter amount</h1>
        <Input
          className="py-7 text-lg"
          placeholder="Enter amount"
          onChange={handleChange}
          value={amount}
        />
      </div>

      <div>
        <h1 className="pb-1">Select payment method</h1>
        <RadioGroup
          className="grid grid-cols-2 gap-3"
          value={paymentMethod}
          onValueChange={handlePaymentMethodChange}
        >
          <div className="flex items-center gap-3 border p-3 rounded-md flex-1">
            <RadioGroupItem className="h-9 w-9" value="RAZORPAY" id="r1" />
            
            <Label htmlFor="r1">
              <div className="bg-white rounded-md w-24 h-10 flex items-center justify-center">
                <img
                  className="h-5 object-contain"
                  src="https://razorpay.com/assets/razorpay-logo.svg"
                  alt=""
                />
              </div>
            </Label>
          </div>

          <div className="flex items-center gap-3 border p-3 rounded-md flex-1">
            <RadioGroupItem
              className="h-9 w-9"
              value="PAYPAL"
              id="r2"
            />
            <Label htmlFor="r2">
              <div className="bg-white rounded-md w-24 h-10 flex items-center justify-center">
                <img
                  className="h-8 object-contain"
                  src="https://www.paypalobjects.com/webstatic/icon/pp258.png"
                  alt=""
                />
              </div>
            </Label>
          </div>
        </RadioGroup>
      </div>

      <Button className="w-full py-7" onClick={handleSubmit}>
        Submit
      </Button>
    </div>
  );
};

export default TopUpForm;
