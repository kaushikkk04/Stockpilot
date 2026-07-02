import { Button } from "@/components/ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import PasswordInput from "@/components/PasswordInput";
import { login, verifyTwoFactorOtp, sendSigninOtp } from "@/State/Auth/Action";

const SigninForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useSelector((store) => store.auth);
  const [otpValue, setOtpValue] = useState("");
  const [password, setPassword] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [verificationType, setVerificationType] = useState(null);
  const [sendingOtpFor, setSendingOtpFor] = useState(null); // "EMAIL" | "MOBILE" | null

  const form = useForm({
    defaultValues: { email: "", password: "" },
  });

  const handleSendSigninOtp = async (type) => {
    setSendingOtpFor(type);
    setVerificationType(type);
    await dispatch(
      sendSigninOtp({ session: auth.session, verificationType: type }),
    );
    setSendingOtpFor(null);
    setOtpSent(true);
  };

  const onSubmit = (data) => {
    dispatch(login({ data: { ...data, password }, navigate }));
  };

  const handleOtpSubmit = () => {
    dispatch(
      verifyTwoFactorOtp({
        otp: otpValue,
        session: auth.session,
        navigate,
        verificationType,
      }),
    );
  };

  if (auth.twoFactorAuthEnabled) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-center">
          Two-Factor Authentication
        </h1>

        {/* Step 1 - Choose method */}
        {!otpSent && (
          <div className="space-y-4">
            <p className="text-sm text-center text-muted-foreground">
              Choose where to receive your OTP
            </p>

            <div
              onClick={() =>
                sendingOtpFor === null && handleSendSigninOtp("EMAIL")
              }
              className={`flex items-center justify-between border rounded-xl p-5 transition-all duration-200 ${
                sendingOtpFor !== null
                  ? "opacity-60 cursor-not-allowed"
                  : "cursor-pointer hover:border-blue-500 hover:bg-slate-900"
              }`}
            >
              <div className="flex items-center gap-4">
                <div>
                  <h3 className="font-semibold text-lg">Email</h3>
                  <p className="text-sm text-muted-foreground">
                    Receive OTP on your email
                  </p>
                </div>
              </div>
              {sendingOtpFor === "EMAIL" && (
                <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-primary" />
              )}
            </div>

            <div
              onClick={() =>
                sendingOtpFor === null && handleSendSigninOtp("MOBILE")
              }
              className={`flex items-center justify-between border rounded-xl p-5 transition-all duration-200 ${
                sendingOtpFor !== null
                  ? "opacity-60 cursor-not-allowed"
                  : "cursor-pointer hover:border-blue-500 hover:bg-slate-900"
              }`}
            >
              <div>
                <h3 className="font-semibold text-lg">Mobile</h3>
                <p className="text-sm text-muted-foreground">
                  Receive OTP on your mobile
                </p>
              </div>
              {sendingOtpFor === "MOBILE" && (
                <span className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-primary" />
              )}
            </div>
          </div>
        )}

        {/* Step 2 - Enter OTP */}
        {otpSent && (
          <div className="flex flex-col items-center gap-6">
            <p className="text-sm text-center text-muted-foreground">
              Enter the OTP sent to your{" "}
              {verificationType === "EMAIL" ? "email" : "mobile"}
            </p>

            <InputOTP value={otpValue} onChange={setOtpValue} maxLength={6}>
              <InputOTPGroup>
                <InputOTPSlot
                  index={0}
                  className="h-10 w-10 sm:h-12 sm:w-12 text-base sm:text-lg"
                />
                <InputOTPSlot
                  index={1}
                  className="h-10 w-10 sm:h-12 sm:w-12 text-base sm:text-lg"
                />
                <InputOTPSlot
                  index={2}
                  className="h-10 w-10 sm:h-12 sm:w-12 text-base sm:text-lg"
                />
              </InputOTPGroup>
              <InputOTPSeparator />
              <InputOTPGroup>
                <InputOTPSlot
                  index={3}
                  className="h-10 w-10 sm:h-12 sm:w-12 text-base sm:text-lg"
                />
                <InputOTPSlot
                  index={4}
                  className="h-10 w-10 sm:h-12 sm:w-12 text-base sm:text-lg"
                />
                <InputOTPSlot
                  index={5}
                  className="h-10 w-10 sm:h-12 sm:w-12 text-base sm:text-lg"
                />
              </InputOTPGroup>
            </InputOTP>

            <Button
              onClick={handleOtpSubmit}
              className="w-full py-5"
              disabled={otpValue.length !== 6}
            >
              {auth.loading ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white" />
                  Verifying...
                </span>
              ) : (
                "Verify OTP"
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
                  sendingOtpFor === null &&
                  handleSendSigninOtp(verificationType)
                }
              >
                {sendingOtpFor !== null ? "Sending..." : "Resend OTP"}
              </span>
            </p>

            {auth.error && <p className="text-red-500 text-sm">{auth.error}</p>}
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl font-bold text-center pb-3">Login</h1>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    className="border w-full border-gray-700 p-5"
                    placeholder="Enter your email"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <PasswordInput
            value={password}
            onChange={setPassword}
            placeholder="Your Password"
            showRules={false}
          />
          <Button type="submit" className="w-full py-5" disabled={auth.loading}>
            {auth.loading ? (
              <span className="flex items-center gap-2">
                <span className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white" />
                Signing in...
              </span>
            ) : (
              "Login"
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
};

export default SigninForm;
