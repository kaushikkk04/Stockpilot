import { Button } from "@/components/ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import PasswordInput, { validatePassword } from "@/components/PasswordInput";
import { useState, useEffect } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { register, verifySignupOtp, resendSignupOtp } from "@/State/Auth/Action";

const SignUpForm = ({ onOtpStageChange }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const auth = useSelector((store) => store.auth);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [showEmailExistsPopup, setShowEmailExistsPopup] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    onOtpStageChange?.(otpSent);
  }, [otpSent]);

  const form = useForm({
    resolver: "",
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    if (auth.error === "EMAIL_ALREADY_USED") {
      setShowEmailExistsPopup(true);
    }
  }, [auth.error]);

  const onSubmit = async (data) => {
    if (!validatePassword(password)) {
      setError("Password does not meet requirements.");
      return;
    }

    if (password !== confirmPassword) {
      return; // Inline message already handles this
    }

    setError("");
    setEmail(data.email);

    const success = await dispatch(register({ ...data, password }));

    if (success) {
      setOtpSent(true);
    }
  };

  if (otpSent) {
    return (
      <div className="flex flex-col items-center gap-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-center">
          Verify Your Email
        </h1>

        <p className="text-sm text-center text-muted-foreground">
          Enter the OTP sent to your <br />
          <span className="font-medium">{email}</span>
        </p>

        <InputOTP value={otp} onChange={setOtp} maxLength={6}>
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
          className="w-full py-5"
          disabled={otp.length !== 6 || auth.loading}
          onClick={async () => {
            if (otp.length !== 6) return;

            await dispatch(
              verifySignupOtp({
                email,
                otp,
                navigate,
              }),
            );
          }}
        >
          {auth.loading ? (
            <span className="flex items-center gap-2">
              <span className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white" />
              Verifying...
            </span>
          ) : (
            "Verify Email"
          )}
        </Button>

        <p className="text-xs text-muted-foreground">
          Didn't receive the code?{" "}
          <span
            className="text-primary hover:underline cursor-pointer"
            onClick={() => dispatch(resendSignupOtp(email))}
          >
            Resend OTP
          </span>
        </p>

        {auth.error && <p className="text-red-500 text-sm">{auth.error}</p>}
      </div>
    );
  }

  return (
    <div className="">
      <h1 className="text-xl font-bold text-center pb-3">Create New Account</h1>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    className="border w-full border-gray-700 p-5"
                    placeholder="Enter your full name"
                    {...field}
                  />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />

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
            placeholder="Password"
            showRules={true}
          />

          <PasswordInput
            value={confirmPassword}
            onChange={setConfirmPassword}
            placeholder="Confirm Password"
            showRules={false}
          />

          {confirmPassword && password !== confirmPassword && (
            <p className="text-red-500 text-xs">Passwords do not match</p>
          )}

          {error && error !== "Passwords do not match." && (
            <p className="text-red-500 text-xs">{error}</p>
          )}

          <Button type="submit" className="w-full py-5" disabled={auth.loading}>
            {auth.loading ? (
              <span className="flex items-center gap-2">
                <span className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white" />
                Creating account...
              </span>
            ) : (
              "Submit"
            )}
          </Button>
        </form>
      </Form>

      {/* Popup for already registered email */}
      <AlertDialog
        open={showEmailExistsPopup}
        onOpenChange={setShowEmailExistsPopup}
      >
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold text-center">
              Account Already Exists
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              An account with this email already exists. Would you like to sign
              in instead?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-3">
            <AlertDialogCancel className="bg-gray-700 text-white hover:bg-gray-600 border-none">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => navigate("/signin")}
              className="!bg-blue-600 hover:!bg-blue-700 text-white"
            >
              Sign In
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default SignUpForm;