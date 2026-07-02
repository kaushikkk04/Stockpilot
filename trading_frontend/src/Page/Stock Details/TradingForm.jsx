import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAssetDetails } from "@/State/Asset/Action";
import { payOrder } from "@/State/Order/Action";
import { store } from "@/State/Store";
import { getUserWallet } from "@/State/Wallet/Action";
import { DotIcon } from "@radix-ui/react-icons";
import { useEffect, useState } from "react";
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
import { toast } from "sonner";

const TradingForm = ({ onClose }) => {
  const [orderType, setOrderType] = useState("BUY");
  const [amount, setAmount] = useState(0);
  const [quantity, setQuantity] = useState(0);
  const { coin, wallet, asset } = useSelector((store) => store);
  const dispatch = useDispatch();

  const handleChange = (e) => {
    const amount = e.target.value;
    setAmount(amount);

    const volume = calculateBuyCost(
      amount,
      coin.coinDetails?.market_data?.current_price?.usd,
    );
    setQuantity(volume);
  };

  const calculateBuyCost = (amount, price) => {
    let volume = amount / price;

    let decimalPlaces = Math.max(2, price.toString().split(".")[0].length);

    return volume.toFixed(decimalPlaces);
  };

  useEffect(() => {
    dispatch(getUserWallet(localStorage.getItem("jwt")));
    if (coin.coinDetails?.id) {
      dispatch(
        getAssetDetails({
          coinId: coin.coinDetails?.id,
          jwt: localStorage.getItem("jwt"),
        }),
      );
    }
  }, [dispatch, coin.coinDetails?.id]);

  const handleBuyCrypto = () => {
    dispatch(
      payOrder({
        jwt: localStorage.getItem("jwt"),
        amount,
        orderData: {
          coinId: coin.coinDetails?.id,
          quantity: Number(quantity),
          amount: Number(amount),
          orderType,
        },
      }),
    );
    onClose();
  };

  return (
    <div className="space-y-8 sm:space-y-10 p-3 sm:p-5">
      <div>
        <div className="flex gap-3 sm:gap-4 items-center justify-between">
          <Input
            className="py-6 sm:py-7 focus:outline-none min-w-0 flex-1"
            placeholder="Enter Amount"
            onChange={handleChange}
            type="number"
            name="amount"
          />

          <div>
            <p className="border text-lg sm:text-2xl flex justify-center items-center w-28 sm:w-36 h-12 sm:h-14 rounded-md shrink-0">
              {quantity}
            </p>
          </div>
        </div>
        {orderType === "BUY" && amount > wallet.userWallet?.balance && (
          <h1 className="text-red-600 text-center pt-4">
            Insufficient wallet balance to buy
          </h1>
        )}

        {orderType === "SELL" &&
          Number(quantity) > Number(asset.assetDetails?.quantity) && (
            <h1 className="text-red-600 text-center pt-4">
              Insufficient quantity to sell
            </h1>
          )}
      </div>
      <div className="flex gap-5 items-center">
        <div>
          <Avatar>
            <AvatarImage src={coin.coinDetails?.image?.large} />
          </Avatar>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <p>{coin.coinDetails?.symbol?.toUpperCase()}</p>
            <DotIcon className="text-gray-400" />
            <p className="text-gray-400">{coin.coinDetails?.name}</p>
          </div>
          <div className="flex items-end gap-2">
            <p className="text-xl font-bold">
              ${coin.coinDetails?.market_data?.current_price?.usd}
            </p>
            <p className="text-red-600">
              <span>
                {coin.coinDetails?.market_data?.price_change_24h?.toFixed(2)}
              </span>
              <span>
                (
                {coin.coinDetails?.market_data?.price_change_percentage_24h?.toFixed(
                  2,
                )}
                %)
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <p>Order Type</p>
        <p>Market Order</p>
      </div>

      <div className="flex items-center justify-between">
        <p>{orderType == "BUY" ? "Available balance" : "Available Quantity"}</p>
        <p>
          {orderType == "BUY"
            ? "$" + wallet.userWallet?.balance
            : asset.assetDetails?.quantity || 0}
        </p>
      </div>

      <div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              disabled={
                orderType === "BUY"
                  ? !amount ||
                    Number(amount) <= 0 ||
                    Number(amount) > Number(wallet.userWallet?.balance)
                  : !amount ||
                    Number(amount) <= 0 ||
                    Number(quantity) > Number(asset.assetDetails?.quantity)
              }
              className={`w-full py-6 ${
                orderType === "SELL" ? "bg-red-600 text-white" : ""
              }`}
            >
              {orderType}
            </Button>
          </AlertDialogTrigger>

          <AlertDialogContent className="max-w-lg">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-2xl font-bold text-center">
                {orderType === "BUY" ? "Confirm Purchase" : "Confirm Sale"}
              </AlertDialogTitle>

              <AlertDialogDescription className="pt-4">
                <p className="text-base text-center">
                  Are you sure you want to{" "}
                  <span className="font-semibold">
                    {orderType.toLowerCase()}
                  </span>{" "}
                  <span className="font-semibold">
                    {coin.coinDetails?.name}
                  </span>
                  ?
                </p>

                <div className="mt-6 rounded-lg border bg-slate-900 p-5 space-y-4">
                  <div className="flex justify-between">
                    <span>Coin</span>
                    <span className="font-semibold">
                      {coin.coinDetails?.symbol?.toUpperCase()}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span>Amount</span>
                    <span className="font-semibold">${amount}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Quantity</span>
                    <span className="font-semibold">{quantity}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Current Price</span>
                    <span className="font-semibold">
                      ${coin.coinDetails?.market_data?.current_price?.usd}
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
                onClick={handleBuyCrypto}
                className={
                  orderType === "BUY"
                    ? "!bg-green-600 hover:!bg-green-700 text-white border-0"
                    : "!bg-red-600 hover:!bg-red-700 text-white border-0"
                }
              >
                {orderType === "BUY" ? "Confirm Buy" : "Confirm Sell"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Button
          className="w-full mt-5 text-xl"
          variant="link"
          onClick={() => setOrderType(orderType == "BUY" ? "SELL" : "BUY")}
        >
          {orderType == "BUY" ? "Or Sell" : "Or Buy"}
        </Button>
      </div>
    </div>
  );
};

export default TradingForm;