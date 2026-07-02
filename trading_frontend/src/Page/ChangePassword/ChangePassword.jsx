import { Button } from "@/components/ui/button";
import { changePassword, logout } from "@/State/Auth/Action";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import PasswordInput, { validatePassword } from "@/components/PasswordInput";
import { useState } from "react";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";

const ChangePassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { auth } = useSelector((store) => store);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const onSubmit = () => {
    if (!validatePassword(newPassword)) {
      setPasswordError("Password does not meet requirements.");
      return;
    }

    if (newPassword !== confirmPassword) {
      return;
    }

    setPasswordError("");

    dispatch(
      changePassword({
        jwt: localStorage.getItem("jwt"),
        oldPassword,
        newPassword,
        navigate,
      }),
    );
  };

  useEffect(() => {
    if (validatePassword(newPassword)) {
      setPasswordError("");
    }
  }, [newPassword]);

  const handleForgotPassword = () => {
    dispatch(logout());
    navigate("/forgot-password");
  };

  return (
    <div className="p-5 mt-5">
      <Button variant="outline" size="icon" onClick={() => navigate(-1)}>
        <ArrowLeft className="h-4 w-4" />
      </Button>

      <div className="flex justify-center pt-8">
        <div className="w-full max-w-md px-6">
          <h1 className="text-2xl font-bold text-center pb-6">
            Change password
          </h1>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmit();
            }}
            className="space-y-5"
          >
            <PasswordInput
              value={oldPassword}
              onChange={setOldPassword}
              placeholder="Current password"
              showRules={false}
            />

            <PasswordInput
              value={newPassword}
              onChange={setNewPassword}
              placeholder="New password"
              showRules={true}
            />

            <>
              <PasswordInput
                value={confirmPassword}
                onChange={setConfirmPassword}
                placeholder="Confirm new password"
                showRules={false}
              />

              {passwordError && (
                <p className="text-red-500 text-xs">❌ {passwordError}</p>
              )}

              {confirmPassword && newPassword !== confirmPassword && (
                <p className="text-red-500 text-xs">
                  ❌ Passwords do not match
                </p>
              )}
            </>

            <Button
              type="submit"
              className="w-full py-5"
              disabled={auth.loading}
            >
              {auth.loading ? "Updating..." : "Update password"}
            </Button>

            <div className="flex justify-center">
              <Button
                type="button"
                variant="ghost"
                onClick={handleForgotPassword}
              >
                Forgot your current password?
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;
