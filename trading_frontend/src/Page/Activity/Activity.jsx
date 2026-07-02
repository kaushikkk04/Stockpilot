import { Avatar, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAllUserOrders } from "@/State/Order/Action";
import { calculateProfit } from "@/Utils/CalculateProfit";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

const Activity = () => {
  const dispatch = useDispatch();
  const { order } = useSelector((store) => store);

  useEffect(() => {
    dispatch(getAllUserOrders({ jwt: localStorage.getItem("jwt") }));
  }, []);
  
  return (
    <div className="p-4 sm:p-5 lg:px-20 pb-5">
      <h1 className="font-bold text-2xl sm:text-3xl pb-5">Activity</h1>

      {order.loading ? (
        <div className="flex justify-center items-center h-[400px]">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary" />
        </div>
      ) : (
        <div className="w-full overflow-x-auto">
          <Table className="border min-w-[700px]">
            <TableHeader>
              <TableRow>
                <TableHead className="py-5">Date & Time</TableHead>
                <TableHead>Trading pair</TableHead>
                <TableHead>Buy price</TableHead>
                <TableHead>Sell price</TableHead>
                <TableHead>Order type</TableHead>
                <TableHead>Profit/Loss</TableHead>
                <TableHead>Value</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {order?.orders?.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <p>
                      {new Date(item.timestamp).toLocaleDateString("en-CA")}
                    </p>
                    <p className="text-gray-400">
                      {new Date(item.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                        hour12: false,
                      })}
                    </p>
                  </TableCell>
                  <TableCell className="font-medium flex items-center gap-2">
                    <Avatar className="-z-50">
                      <AvatarImage src={item?.orderItem?.coin?.image} />
                    </Avatar>
                    <span>{item?.orderItem?.coin?.name}</span>
                  </TableCell>
                  <TableCell>
                    ${item?.orderItem?.buyPrice.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    {item?.orderType === "BUY"
                      ? "-"
                      : `$${Number(item?.orderItem?.sellPrice).toLocaleString()}`}
                  </TableCell>
                  <TableCell>{item?.orderType}</TableCell>
                  <TableCell>{calculateProfit(item)}</TableCell>
                  <TableCell>${item?.price.toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default Activity;
