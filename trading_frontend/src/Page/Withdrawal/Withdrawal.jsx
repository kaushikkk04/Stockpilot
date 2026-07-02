import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { useDispatch, useSelector } from "react-redux";
import { store } from "@/State/Store";
import { useEffect } from "react";
import { getWithdrawalHistory } from "@/State/Withdrawal/Action";

const Withdrawal = () => {
  const dispatch = useDispatch();
  const { wallate, withdrawal } = useSelector((store) => store);

  useEffect(() => {
    dispatch(getWithdrawalHistory({ jwt: localStorage.getItem("jwt") }));
  }, []);

  return (
    <div className="p-4 sm:p-5 lg:px-20 pb-5">
      <h1 className="font-bold text-2xl sm:text-3xl pb-5">Withdrawal</h1>

      <div className="w-full overflow-x-auto">
        <Table className="border min-w-[600px]">
          <TableHeader>
            <TableRow>
              <TableHead className="py-5">Date</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {withdrawal.history.map((item, index) => (
              <TableRow key={index}>
                <TableCell>
                  <TableCell>
                    <p className="font-medium">
                      {new Date(item.date).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}{" "}
                      at{" "}
                      {new Date(item.date).toLocaleTimeString("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                        hour12: false,
                      })}
                    </p>
                  </TableCell>
                </TableCell>

                <TableCell>Bank Account</TableCell>

                <TableCell>${item.amount.toLocaleString()}</TableCell>

                <TableCell>
                  <span
                    className={`px-4 py-1 rounded-md text-white text-xs font-semibold uppercase
      ${
        item.status === "SUCCESS"
          ? "bg-green-500"
          : item.status === "PENDING"
            ? "bg-red-500"
            : item.status === "DECLINED"
              ? "bg-gray-500"
              : "bg-slate-500"
      }`}
                  >
                    {item.status}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default Withdrawal;