import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { store } from "@/State/Store";
import { addItemToWatchlist, getUserWatchlist } from "@/State/Watchlist/Action";
import { existInWatchlist } from "@/Utils/ExistInWatchlist";
import { BookmarkFilledIcon } from "@radix-ui/react-icons";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

const Watchlist = () => {
  const dispatch = useDispatch();
  const { watchlist, loading, error, items } = useSelector(
    (store) => store.watchlist,
  );

  useEffect(() => {
    dispatch(getUserWatchlist(localStorage.getItem("jwt")));
  }, []);

  const handleAddToWatchlist = (item) => {
    dispatch(
      addItemToWatchlist({
        coinId: item?.id,
        jwt: localStorage.getItem("jwt"),
      }),
    );
  };

  const handleRemoveToWatchlist = (value) => {
    dispatch(
      addItemToWatchlist({
        coinId: value,
        jwt: localStorage.getItem("jwt"),
      }),
    );
  };

  return (
    <div>
      <div className="p-4 sm:p-5 lg:px-20 pb-5">
        <h1 className="font-bold text-2xl sm:text-3xl pb-5">Watchlist</h1>

        <div className="w-full overflow-x-auto">
          <Table className="border min-w-[800px]">
            <TableHeader>
              <TableRow>
                <TableHead className="py-5">Coin</TableHead>
                <TableHead>Symbol</TableHead>
                <TableHead>Volume</TableHead>
                <TableHead>Market Cap</TableHead>
                <TableHead>Price Change% (24h)</TableHead>
                <TableHead>Price</TableHead>
                <TableHead className="text-red-600">Remove</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {items?.map((item, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium flex items-center gap-2">
                    <Avatar className="-z-50">
                      <AvatarImage src={item.image} />
                    </Avatar>
                    <span>{item.name}</span>
                  </TableCell>

                  <TableCell>{item.symbol.toUpperCase()}</TableCell>

                  <TableCell>
                    ${item.total_volume.toLocaleString()}
                  </TableCell>

                  <TableCell>
                    ${item.market_cap.toLocaleString()}
                  </TableCell>

                  <TableCell
                    className={
                      item.price_change_percentage_24h >= 0
                        ? "text-green-500"
                        : "text-red-500"
                    }
                  >
                    {Number(item.price_change_percentage_24h).toFixed(5)}%
                  </TableCell>

                  <TableCell>
                    ${item.current_price.toLocaleString()}
                  </TableCell>

                  <TableCell>
                    <Button
                      variant="ghost"
                      onClick={() => handleRemoveToWatchlist(item.id)}
                      size="icon"
                      className="h-10 w-10"
                    >
                      <BookmarkFilledIcon className="w-6 h-6" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
};

export default Watchlist;