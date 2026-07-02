import { Avatar, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getUserAssets } from "@/State/Asset/Action";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

const Portfolio = () => {
  const dispatch = useDispatch();
  const { asset } = useSelector((store) => store);

  useEffect(() => {
    dispatch(getUserAssets({ jwt: localStorage.getItem("jwt") }));
  }, []);

  return (
    <div className="p-4 sm:p-5 lg:px-20 pb-5">
      <h1 className="font-bold text-2xl sm:text-3xl pb-3">Portfolio</h1>

      <ScrollArea className="w-full">
        {asset.loading ? (
          <div className="flex justify-center items-center h-[300px]">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary" />
          </div>
        ) : asset.userAssets?.length === 0 ? (
          <p className="text-center text-muted-foreground py-10">
            You don't have any assets yet.
          </p>
        ) : (
          <Table className="min-w-[900px]">
            <TableHeader>
              <TableRow>
                <TableHead>Asset</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Market Cap Change (24h)</TableHead>
                <TableHead>Market Cap Change% (24h)</TableHead>
                <TableHead>Volume</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {asset.userAssets?.map((item, index) => (
                <TableRow key={item.id ?? index}>
                  <TableCell className="font-medium flex items-center gap-2">
                    <Avatar className="-z-50">
                      <AvatarImage src={item.coin?.image} />
                    </Avatar>
                    <span>{item.coin?.name}</span>
                  </TableCell>

                  <TableCell>
                    ${item.coin?.current_price?.toLocaleString() ?? "—"}
                  </TableCell>
                  <TableCell>{Number(item.quantity)}</TableCell>
                  <TableCell
                    className={
                      item.coin?.market_cap_change_24h >= 0
                        ? "text-green-500"
                        : "text-red-500"
                    }
                  >
                    {item.coin?.market_cap_change_24h >= 0
                      ? `$${Number(item.coin?.market_cap_change_24h).toLocaleString()}`
                      : `-$${Math.abs(
                          Number(item.coin?.market_cap_change_24h),
                        ).toLocaleString()}`}
                  </TableCell>
                  <TableCell
                    className={
                      item.coin?.market_cap_change_percentage_24h >= 0
                        ? "text-green-500"
                        : "text-red-500"
                    }
                  >
                    {item.coin?.market_cap_change_percentage_24h != null
                      ? Number(
                          item.coin.market_cap_change_percentage_24h,
                        ).toFixed(2)
                      : "—"}
                    %
                  </TableCell>
                  <TableCell>
                    {item.coin?.total_volume != null
                      ? `$${Number(item.coin.total_volume).toLocaleString()}`
                      : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
};

export default Portfolio;