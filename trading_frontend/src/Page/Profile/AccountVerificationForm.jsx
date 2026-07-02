import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { sendOtp, enableTwoFactor } from "@/State/Auth/Action";
import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { toast } from "sonner";

const AccountVerificationForm = ({ onClose }) => {
  const [value, setValue] = useState("");
  const [session, setSession] = useState(null);
  const [otpSent, setOtpSent] = useState(false);
  const [verificationType, setVerificationType] = useState(null);
  const [sendingOtpFor, setSendingOtpFor] = useState(null); // "EMAIL" | "MOBILE" | null
  const [submitting, setSubmitting] = useState(false);
  const { auth, userProfile } = useSelector((store) => store);
  const dispatch = useDispatch();
  const jwt = localStorage.getItem("jwt");
  

  const handleSendOtp = async (type) => {
    setSendingOtpFor(type);
    setVerificationType(type);
    const sessionId = await dispatch(sendOtp({ jwt, verificationType: type }));
    setSession(sessionId);
    setSendingOtpFor(null);
    setOtpSent(true);
  };

  const handleSubmit = async () => {
    setSubmitting(true);

    const result = await dispatch(
      enableTwoFactor({
        otp: value,
        session,
        jwt,
        verificationType,
      }),
    );

    setSubmitting(false);

    if (result) {
      toast.success("Two-Factor Authentication enabled successfully.");
      onClose?.();
    }
  };

  const mobile = userProfile?.profile?.mobile;
  const mobileCode = userProfile?.profile?.mobileCode || "+91";

  return (
    <div className="flex justify-center">
      <div className="space-y-5 mt-5 w-full">
        {/* Step 1 - Choose method */}
        {!otpSent && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground text-center">
              Choose where to receive your OTP
            </p>

            {/* Email option */}
            <div className="flex justify-between items-center border rounded-md p-4">
              <div>
                <p className="text-sm font-medium">Email</p>
                <p className="text-xs text-muted-foreground">
                  {auth.user?.email}
                </p>
              </div>
              <Button
                size="sm"
                disabled={sendingOtpFor !== null}
                onClick={() => handleSendOtp("EMAIL")}
              >
                {sendingOtpFor === "EMAIL" ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white" />
                    Sending...
                  </span>
                ) : (
                  "Send OTP"
                )}
              </Button>
            </div>

            {/* Mobile option */}
            <div className="flex justify-between items-center border rounded-md p-4">
              <div>
                <p className="text-sm font-medium">Mobile</p>
                <p className="text-xs text-muted-foreground">
                  {mobile
                    ? `${mobileCode} ${mobile}`
                    : "No mobile number in profile"}
                </p>
              </div>
              <Button
                size="sm"
                disabled={!mobile || sendingOtpFor !== null}
                onClick={() => handleSendOtp("MOBILE")}
              >
                {sendingOtpFor === "MOBILE" ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white" />
                    Sending...
                  </span>
                ) : (
                  "Send OTP"
                )}
              </Button>
            </div>

            {!mobile && (
              <p className="text-xs text-orange-400 text-center">
                Add your mobile number in Profile to use mobile OTP.
              </p>
            )}
          </div>
        )}

        {/* Step 2 - Enter OTP */}
        {otpSent && (
          <div className="flex flex-col gap-6 items-center pt-4">
            <p className="text-sm text-muted-foreground text-center">
              OTP sent to your{" "}
              {verificationType === "EMAIL" ? "email" : "mobile"}
            </p>

            <InputOTP value={value} onChange={setValue} maxLength={6}>
              <InputOTPGroup>
                <InputOTPSlot index={0} className="h-10 w-10 sm:h-12 sm:w-12 text-base sm:text-lg" />
                <InputOTPSlot index={1} className="h-10 w-10 sm:h-12 sm:w-12 text-base sm:text-lg" />
                <InputOTPSlot index={2} className="h-10 w-10 sm:h-12 sm:w-12 text-base sm:text-lg" />
              </InputOTPGroup>
              <InputOTPSeparator />
              <InputOTPGroup>
                <InputOTPSlot index={3} className="h-10 w-10 sm:h-12 sm:w-12 text-base sm:text-lg" />
                <InputOTPSlot index={4} className="h-10 w-10 sm:h-12 sm:w-12 text-base sm:text-lg" />
                <InputOTPSlot index={5} className="h-10 w-10 sm:h-12 sm:w-12 text-base sm:text-lg" />
              </InputOTPGroup>
            </InputOTP>

            <Button
              onClick={handleSubmit}
              className="w-full"
              disabled={value.length !== 6 || submitting}
            >
              {submitting ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white" />
                  Verifying...
                </span>
              ) : (
                "Verify & Enable 2FA"
              )}
            </Button>

            <p className="text-xs text-muted-foreground">
              Didn't receive the code?{" "}
              <span
                className={`text-primary hover:underline ${
                  sendingOtpFor !== null
                    ? "opacity-60 cursor-not-allowed"
                    : "cursor-pointer"
                }`}
                onClick={() =>
                  sendingOtpFor === null && handleSendOtp(verificationType)
                }
              >
                {sendingOtpFor !== null ? "Sending..." : "Resend OTP"}
              </span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AccountVerificationForm;