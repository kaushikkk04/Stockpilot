import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  sendResetPasswordOtp,
  verifyResetPasswordOtp,
} from "@/State/Auth/Action";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import PasswordInput, { validatePassword } from "@/components/PasswordInput";
import { VERIFY_RESET_PASSWORD_OTP_FAILURE } from "@/State/Auth/ActionType";

const ForgotPasswordForm = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const { auth } = useSelector((store) => store);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleEmailSubmit = () => {
    dispatch(sendResetPasswordOtp(email));
    setStep(2);
  };

  const handlePasswordSubmit = () => {
    dispatch(
      verifyResetPasswordOtp({
        otp,
        session: auth.resetPasswordSession,
        newPassword,
        navigate,
      }),
    );
  };

  return (
    <div>
      <h1 className="text-xl font-bold text-center pb-3">Forgot Password</h1>

      {step === 1 && (
        <div className="space-y-6">
          <Input
            placeholder="Enter your email"
            className="border w-full border-gray-700 p-5"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button className="w-full py-5" onClick={handleEmailSubmit}>
            Send OTP
          </Button>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col items-center gap-6 pt-4">
          <p className="text-sm text-muted-foreground">
            Enter the OTP sent to your email
          </p>
          <InputOTP value={otp} onChange={setOtp} maxLength={6}>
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
            className="w-full py-5"
            onClick={() => setStep(3)}
            disabled={otp.length !== 6}
          >
            Verify OTP
          </Button>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6">
          <p className="text-sm text-muted-foreground text-center">
            Enter your new password
          </p>

          <PasswordInput
            value={newPassword}
            onChange={(val) => {
              setNewPassword(val);
              if (auth.error)
                dispatch({
                  type: VERIFY_RESET_PASSWORD_OTP_FAILURE,
                  payload: null,
                });
            }}
            placeholder="New Password"
            showRules={true}
          />

          <PasswordInput
            value={confirmPassword}
            onChange={setConfirmPassword}
            placeholder="Confirm New Password"
            showRules={false}
          />

          {confirmPassword && newPassword !== confirmPassword && (
            <p className="text-red-500 text-xs">Passwords do not match</p>
          )}

          <Button
            className="w-full py-5"
            onClick={handlePasswordSubmit}
            disabled={
              !validatePassword(newPassword) ||
              newPassword !== confirmPassword ||
              auth.loading
            }
          >
            {auth.loading ? (
              <span className="flex items-center gap-2">
                <span className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white" />
                Resetting...
              </span>
            ) : (
              "Reset Password"
            )}
            Reset Password
          </Button>

          {auth.error && (
            <div className="flex items-center gap-2 text-red-500 text-xs">
              <div className="w-4 h-4 rounded-sm bg-red-500 flex items-center justify-center flex-shrink-0">
                <span className="text-white text-[10px]">✕</span>
              </div>
              <span>{auth.error}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ForgotPasswordForm;