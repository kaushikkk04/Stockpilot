import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  BookmarkFilledIcon,
  BookmarkIcon,
  DotIcon,
} from "@radix-ui/react-icons";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import TradingForm from "./TradingForm";
import StockChart from "../Home/StockChart";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchCoinDetails } from "@/State/Coin/Action";
import { addItemToWatchlist, getUserWatchlist } from "@/State/Watchlist/Action";
import { existInWatchlist } from "@/Utils/ExistInWatchlist";
import { toast } from "sonner";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";

const StockDetails = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const { coin, watchlist } = useSelector((store) => store);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Save last visited coin
    localStorage.setItem("lastViewedCoin", id);

    dispatch(
      fetchCoinDetails({
        coinId: id,
        jwt: localStorage.getItem("jwt"),
      }),
    );

    dispatch(getUserWatchlist(localStorage.getItem("jwt")));
  }, [id, dispatch]);

  const handleAddToWatchlist = () => {
    const isInWatchlist = existInWatchlist(watchlist.items, coin.coinDetails);
    dispatch(
      addItemToWatchlist({
        coinId: coin.coinDetails?.id,
        jwt: localStorage.getItem("jwt"),
      }),
    );

    if (isInWatchlist) {
      toast.error(`${coin.coinDetails?.name} removed from watchlist`);
    } else {
      toast.success(`${coin.coinDetails?.name} added to watchlist`);
    }
  };

  if (coin.loading || !coin.coinDetails) {
    return (
      <div className="flex justify-center items-center h-[80vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-5 mt-5">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div className="flex items-start gap-3 sm:gap-5">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate(-1)}
            className="sm:-mt-7 shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div className="flex gap-3 sm:gap-5 items-center min-w-0">
            <div className="shrink-0">
              <Avatar>
                <AvatarImage src={coin.coinDetails?.image.large} />
              </Avatar>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p>{coin.coinDetails?.symbol?.toUpperCase()}</p>
                <DotIcon className="text-gray-400" />
                <p className="text-gray-400 truncate">
                  {coin.coinDetails?.name}
                </p>
              </div>
              <div className="flex items-end gap-2 flex-wrap">
                <p className="text-xl font-bold">
                  ${coin.coinDetails?.market_data?.current_price?.usd}
                </p>
                <p className="text-red-600">
                  <span>
                    {coin.coinDetails?.market_data?.market_cap_change_24h}
                  </span>
                  <span>
                    (
                    {
                      coin.coinDetails?.market_data
                        ?.market_cap_change_percentage_24h
                    }
                    %)
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 self-end sm:self-auto">
          <Button onClick={handleAddToWatchlist}>
            {existInWatchlist(watchlist.items, coin.coinDetails) ? (
              <BookmarkIcon className="h-6 w-6" />
            ) : (
              <BookmarkFilledIcon className="h-6 w-6" />
            )}
          </Button>

          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setIsOpen(true)} size="lg">
                Trade
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>How much do you want to spend?</DialogTitle>
              </DialogHeader>

              <TradingForm onClose={() => setIsOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="mt-8 sm:mt-14">
        <StockChart coinId={id} />
      </div>
    </div>
  );
};

export default StockDetails;