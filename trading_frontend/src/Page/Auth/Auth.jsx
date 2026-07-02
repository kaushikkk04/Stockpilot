import { useState } from "react";
import { Button } from "@/components/ui/button";
import "./Auth.css";
import SignUpForm from "./SignUpForm";
import { useLocation, useNavigate } from "react-router-dom";
import ForgotPasswordForm from "./ForgotPasswordForm";
import SigninForm from "./SigninForm";
import { useSelector } from "react-redux";

const Auth = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useSelector((store) => store.auth);

  const [isOtpStage, setIsOtpStage] = useState(false);

  return (
    <div className="h-screen relative authContainer">
      <div className="absolute inset-0 bg-black/50">
        <div
          className="bgBlur absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
          w-[92vw] sm:w-[26rem] md:w-[30rem] max-h-[90vh] overflow-y-auto
          rounded-md bg-black/40 border border-white/20 shadow-2xl shadow-black
          px-5 sm:px-8 md:px-10 py-6 sm:py-8"
        >
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold pb-6 sm:pb-9 text-center">
            Stock Pilot
          </h1>

          {location.pathname === "/signup" ? (
            <section className="w-full">
              <SignUpForm onOtpStageChange={setIsOtpStage} />

              {!isOtpStage && (
                <div className="flex items-center justify-center">
                  <span>Already have account?</span>
                  <Button
                    variant="ghost"
                    onClick={() => navigate("/signin")}
                  >
                    Signin
                  </Button>
                </div>
              )}
            </section>
          ) : location.pathname === "/forgot-password" ? (
            <section className="w-full">
              <ForgotPasswordForm />

              <div className="flex items-center justify-center mt-3">
                <span>Back to login</span>
                <Button
                  variant="ghost"
                  onClick={() => navigate("/signin")}
                >
                  Signin
                </Button>
              </div>
            </section>
          ) : (
            <section className="w-full">
              <SigninForm />

              {!auth.twoFactorAuthEnabled && (
                <>
                  <div className="flex items-center justify-center">
                    <span>Don't have account?</span>
                    <Button
                      variant="ghost"
                      onClick={() => navigate("/signup")}
                    >
                      Signup
                    </Button>
                  </div>

                  <div className="mt-10">
                    <Button
                      className="w-full py-5"
                      variant="outline"
                      onClick={() => navigate("/forgot-password")}
                    >
                      Forgot password
                    </Button>
                  </div>
                </>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;