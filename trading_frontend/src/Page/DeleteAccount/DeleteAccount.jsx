import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { deleteAccount, sendDeleteAccountOtp, verifyPassword } from "@/State/Auth/Action";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useEffect } from "react";
import { checkDeleteEligibility } from "@/State/Auth/Action";

const REASONS = [
  "Not using the platform anymore",
  "Concerned about privacy/security",
  "Found a better alternative",
  "Too many emails/notifications",
  "Other",
];

const DeleteAccount = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { auth } = useSelector((store) => store);
  const jwt = localStorage.getItem("jwt");

  const [step, setStep] = useState(1);
  const [reason, setReason] = useState("");
  const [reasonOther, setReasonOther] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");

  const goToPassword = () => {
    if (!reason) {
      toast.error("Please select a reason before continuing.");
      return;
    }

    setStep(2);
  };

  const goToOtp = async () => {
    if (!password) return;
    const isValid = await dispatch(verifyPassword(jwt, password));
    if (!isValid) return; // toast already shown, stays on step 2
    const sent = await dispatch(sendDeleteAccountOtp(jwt));
    if (sent) setStep(3);
  };

  useEffect(() => {
  const verify = async () => {
    const result = await dispatch(checkDeleteEligibility(jwt));
    if (result && !result.eligible) {
      toast.error("Please clear your wallet balance and sell all holdings first.");
      navigate("/wallet");
    }
  };
  verify();
}, []);

  const confirmDeletion = () => {
    if (!otp) return;
    dispatch(
      deleteAccount({
        jwt,
        reason,
        reasonOther: reason === "Other" ? reasonOther : "",
        password,
        otp,
        navigate,
      }),
    );
  };

  return (
    <div className="p-5 mt-5">
      <Button
        variant="outline"
        size="icon"
        onClick={() => {
          if (step === 3) {
            setStep(2);
          } else if (step === 2) {
            setStep(1);
          } else {
            navigate(-1);
          }
        }}
      >
        <ArrowLeft className="h-4 w-4" />
      </Button>

      <div className="flex justify-center pt-8">
        <div className="w-full max-w-md px-6">
          <h1 className="text-2xl font-bold text-center pb-2">
            Delete account
          </h1>
          <p className="text-sm text-muted-foreground text-center pb-6">
            Your account will be deactivated immediately. You can recover it
            anytime within 10 days simply by logging back in. After 10 days, it
            will be permanently deleted.
          </p>

          {step === 1 && (
            <div className="space-y-3">
              <p className="text-sm font-medium pb-1">Why are you leaving?</p>
              {REASONS.map((r) => (
                <label
                  key={r}
                  className="flex items-center gap-2 border rounded-md p-3 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="reason"
                    value={r}
                    checked={reason === r}
                    onChange={() => setReason(r)}
                  />
                  <span className="text-sm">{r}</span>
                </label>
              ))}

              {reason === "Other" && (
                <Textarea
                  placeholder="Tell us more..."
                  value={reasonOther}
                  onChange={(e) => setReasonOther(e.target.value)}
                />
              )}

              <Button className="w-full py-5 mt-4" onClick={goToPassword}>
                Continue
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <Input
                type="password"
                placeholder="Enter your password"
                className="border w-full border-gray-700 p-5"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Button
                className="w-full py-5"
                onClick={goToOtp}
                disabled={auth.loading}
              >
                {auth.loading ? "Sending OTP..." : "Send OTP"}
              </Button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Enter the OTP sent to {auth.user?.email}
              </p>
              <Input
                placeholder="Enter OTP"
                className="border w-full border-gray-700 p-5"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
              <Button
                variant="destructive"
                className="w-full py-5"
                onClick={confirmDeletion}
                disabled={auth.loading}
              >
                {auth.loading ? "Deleting..." : "Confirm deletion"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeleteAccount;
