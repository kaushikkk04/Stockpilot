import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getAllWithdrawalRequest,
  proceedWithdrawal,
} from "@/State/Withdrawal/Action";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { logout } from "@/State/Auth/Action";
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

const WithdrawalAdmin = () => {
  const dispatch = useDispatch();
  const { withdrawal } = useSelector((store) => store);
  const jwt = localStorage.getItem("jwt");

  useEffect(() => {
    dispatch(getAllWithdrawalRequest({ jwt }));
  }, []);

  const handleLogout = () => {
    dispatch(logout());
  };

  

  const handleProceed = async (id, accept) => {
    await dispatch(proceedWithdrawal({ id, jwt, accept }));
    dispatch(getAllWithdrawalRequest({ jwt }));
  };

  return (
    <div className="p-4 sm:p-5 lg:px-20">
      {/* Top bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-8 border-b pb-4">
        <h1 className="text-xl sm:text-2xl font-bold">Stock Pilot — Admin</h1>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline">Logout</Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="max-w-md">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-xl font-bold text-center">
                Confirm Logout
              </AlertDialogTitle>
              <AlertDialogDescription className="text-center">
                Are you sure you want to logout from the admin panel?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="gap-3">
              <AlertDialogCancel className="bg-gray-700 text-white hover:bg-gray-600 border-none">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleLogout}
                className="!bg-red-600 hover:!bg-red-700 text-white"
              >
                Logout
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <h1 className="font-bold text-2xl sm:text-3xl pb-5">Withdrawal Requests</h1>

      {/* Spinner or Table */}
      {withdrawal.loading ? (
        <div className="flex justify-center items-center h-[400px]">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary" />
        </div>
      ) : (
        <div className="w-full overflow-x-auto">
        <Table className="border min-w-[700px]">
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Bank Account</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {withdrawal.requests?.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  {item.date
                    ? new Date(item.date).toLocaleDateString()
                    : "Pending"}
                </TableCell>
                <TableCell>{item.user?.fullName || item.user?.email}</TableCell>
                <TableCell>${item.amount}</TableCell>
                <TableCell>
                  {item.paymentDetails
                    ? `${item.paymentDetails.bankName} - ${"*".repeat(
                        item.paymentDetails.accountNumber.length - 4,
                      )}${item.paymentDetails.accountNumber.slice(-4)}`
                    : "N/A"}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      item.status === "SUCCESS"
                        ? "default"
                        : item.status === "DECLINE"
                          ? "destructive"
                          : "secondary"
                    }
                  >
                    {item.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right space-x-2">
                  {item.status === "PENDING" && (
                    <>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm">Approve</Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="max-w-lg">
                          <AlertDialogHeader>
                            <AlertDialogTitle className="text-xl font-bold text-center">
                              Approve Withdrawal
                            </AlertDialogTitle>
                            <AlertDialogDescription className="text-center">
                              Are you sure you want to approve this withdrawal
                              request?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter className="gap-3">
                            <AlertDialogCancel className="bg-gray-700 text-white hover:bg-gray-600 border-none">
                              Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleProceed(item.id, true)}
                              className="!bg-green-600 hover:!bg-green-700 text-white"
                            >
                              Approve
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="destructive">
                            Reject
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="max-w-md">
                          <AlertDialogHeader>
                            <AlertDialogTitle className="text-xl font-bold text-center">
                              Reject Withdrawal
                            </AlertDialogTitle>
                            <AlertDialogDescription className="text-center">
                              Are you sure you want to reject this withdrawal
                              request?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter className="gap-3">
                            <AlertDialogCancel className="bg-gray-700 text-white hover:bg-gray-600 border-none">
                              Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleProceed(item.id, false)}
                              className="!bg-red-600 hover:!bg-red-700 text-white"
                            >
                              Reject
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </>
                  )}
                  {(item.status === "SUCCESS" || item.status === "DECLINE") && (
                    <span className="text-gray-400 text-sm">Done</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        </div>
      )}
    </div>
  );
};

export default WithdrawalAdmin;