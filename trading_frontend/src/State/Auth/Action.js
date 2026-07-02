import axios from "axios";
import {
  CHANGE_PASSWORD_FAILURE,
  CHANGE_PASSWORD_REQUEST,
  CHANGE_PASSWORD_SUCCESS,
  CHECK_DELETE_ELIGIBILITY_FAILURE,
  CHECK_DELETE_ELIGIBILITY_REQUEST,
  CHECK_DELETE_ELIGIBILITY_SUCCESS,
  DELETE_ACCOUNT_FAILURE,
  DELETE_ACCOUNT_REQUEST,
  DELETE_ACCOUNT_SUCCESS,
  ENABLE_TWO_STEP_AUTHENTICATION_FAILURE,
  ENABLE_TWO_STEP_AUTHENTICATION_REQUEST,
  ENABLE_TWO_STEP_AUTHENTICATION_SUCCESS,
  GET_USER_FAILURE,
  GET_USER_REQUEST,
  GET_USER_SUCCESS,
  LOGIN_FAILURE,
  LOGIN_REQUEST,
  LOGIN_SUCCESS,
  LOGIN_TWO_FACTOR_OTP_FAILURE,
  LOGIN_TWO_FACTOR_OTP_REQUEST,
  LOGIN_TWO_FACTOR_OTP_SUCCESS,
  LOGIN_TWO_FACTOR_REQUIRED,
  LOGOUT,
  REGISTER_FAILURE,
  REGISTER_REQUEST,
  REGISTER_SUCCESS,
  SEND_DELETE_ACCOUNT_OTP_FAILURE,
  SEND_DELETE_ACCOUNT_OTP_REQUEST,
  SEND_DELETE_ACCOUNT_OTP_SUCCESS,
  SEND_RESET_PASSWORD_OTP_FAILURE,
  SEND_RESET_PASSWORD_OTP_REQUEST,
  SEND_RESET_PASSWORD_OTP_SUCCESS,
  SEND_VERIFICATION_OTP_FAILURE,
  SEND_VERIFICATION_OTP_REQUEST,
  SEND_VERIFICATION_OTP_SUCCESS,
  VERIFY_PASSWORD_FAILURE,
  VERIFY_PASSWORD_REQUEST,
  VERIFY_PASSWORD_SUCCESS,
  VERIFY_RESET_PASSWORD_OTP_FAILURE,
  VERIFY_RESET_PASSWORD_OTP_REQUEST,
  VERIFY_RESET_PASSWORD_OTP_SUCCESS,
} from "./ActionType";
import { API_BASE_URL } from "@/Config/Api";
import { toast } from "sonner";

export const register = (userData) => async (dispatch) => {
  dispatch({ type: REGISTER_REQUEST });

  try {
    const response = await axios.post(
      `${API_BASE_URL}/auth/signup`,
      userData
    );

    dispatch({
      type: REGISTER_SUCCESS,
      payload: response.data,
    });

    toast.success("OTP sent to your email.");

    return true;

  } catch (error) {

    const backendMsg = error.response?.data?.message;

    if (backendMsg === "Email is already used.") {
      dispatch({
        type: REGISTER_FAILURE,
        payload: "EMAIL_ALREADY_USED",
      });
      return false;
    }

    dispatch({
      type: REGISTER_FAILURE,
      payload: backendMsg || error.message,
    });

    toast.error(
      backendMsg || "Unable to send verification email."
    );

    return false;
  }
};

  export const resendSignupOtp = (email) => async () => {
  try {
    await axios.post(
      `${API_BASE_URL}/auth/signup/resend-otp`,
      {
        email,
      }
    );

    toast.success("OTP sent successfully.");

    return true;
  } catch (error) {
    toast.error(
      error.response?.data?.message || "Unable to resend OTP."
    );

    return false;
  }
};


export const login = (userData) => async (dispatch) => {
  
  dispatch({ type: LOGIN_REQUEST });

  try {
    const response = await axios.post(
      `${API_BASE_URL}/auth/signin`,
      userData.data,
    );

  
    const user = response.data;

    if (user.twoFactorAuthEnabled) {
      dispatch({
        type: LOGIN_TWO_FACTOR_REQUIRED,
        payload: { session: user.session },
      });
    } else {
      dispatch({
        type: LOGIN_SUCCESS,
        payload: { jwt: user.jwt, twoFactorAuthEnabled: false, session: null },
      });
      localStorage.setItem("jwt", user.jwt);
      userData.navigate("/");
    }
  } catch (error) {
  

    const backendMsg = error.response?.data?.message;

    dispatch({
      type: LOGIN_FAILURE,
      payload: backendMsg,
    });
  

    toast.error(
      backendMsg === "WRONG_PASSWORD"
        ? "Wrong password"
        : backendMsg === "USER_NOT_FOUND"
          ? "No account found with this email"
          : "Login failed",
    );

  }
};

export const getUser = (jwt) => async (dispatch) => {
  dispatch({ type: GET_USER_REQUEST });

  try {
    const response = await axios.get(`${API_BASE_URL}/api/users/profile`, {
      headers: {
        Authorization: `Bearer ${jwt}`,
      },
    });
    const user = response.data;
    

    dispatch({ type: GET_USER_SUCCESS, payload: user });
  } catch (error) {
    dispatch({ type: GET_USER_FAILURE, payload: error.message });
  
  }
};

export const logout = () => (dispatch) => {
  localStorage.clear();
  dispatch({ type: LOGOUT });
};

export const sendOtp =
  ({ jwt, verificationType }) =>
  async (dispatch) => {
    dispatch({ type: SEND_VERIFICATION_OTP_REQUEST });
    try {
      const response = await axios.post(
        `${API_BASE_URL}/auth/two-factor/send-otp`,
        { verificationType },
        { headers: { Authorization: `Bearer ${jwt}` } },
      );
      dispatch({ type: SEND_VERIFICATION_OTP_SUCCESS, payload: response.data });
      return response.data.session;
    } catch (error) {
      dispatch({ type: SEND_VERIFICATION_OTP_FAILURE, payload: error.message });
    }
  };

export const enableTwoFactor =
  ({ otp, session, jwt, verificationType }) =>
  async (dispatch) => {
    dispatch({
      type: ENABLE_TWO_STEP_AUTHENTICATION_REQUEST,
    });

    try {
      const response = await axios.patch(
        `${API_BASE_URL}/auth/two-factor/enable?otp=${otp}&session=${session}&verificationType=${verificationType}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${jwt}`,
          },
        },
      );

      dispatch({
        type: ENABLE_TWO_STEP_AUTHENTICATION_SUCCESS,
        payload: response.data,
      });

      dispatch(getUser(jwt));

      return response.data;
    } catch (error) {
      const msg =
        error.response?.data?.message || "Invalid OTP. Please try again.";

      dispatch({
        type: ENABLE_TWO_STEP_AUTHENTICATION_FAILURE,
        payload: msg,
      });

      toast.error(msg);

      return null;
    }
  };

export const verifyTwoFactorOtp =
  ({ otp, session, navigate, verificationType }) =>
  async (dispatch) => {
    dispatch({ type: LOGIN_TWO_FACTOR_OTP_REQUEST });

    
    

    try {
      const response = await axios.post(
        `${API_BASE_URL}/auth/two-factor/otp/${otp}?id=${session}&verificationType=${verificationType || "EMAIL"}`,
      );

      

      dispatch({
        type: LOGIN_TWO_FACTOR_OTP_SUCCESS,
        payload: response.data.jwt,
      });
      localStorage.setItem("jwt", response.data.jwt);
      navigate("/");
    } catch (error) {

      const msg =
        error.response?.data?.message || "Invalid OTP. Please try again.";

      dispatch({
        type: LOGIN_TWO_FACTOR_OTP_FAILURE,
        payload: msg,
      });

      toast.error(msg);
    }
  };

export const sendResetPasswordOtp = (email) => async (dispatch) => {
  dispatch({ type: SEND_RESET_PASSWORD_OTP_REQUEST });
  try {
    const response = await axios.post(
      `${API_BASE_URL}/auth/users/reset-password/send-otp`,
      { sendTo: email, verificationType: "EMAIL" },
    );
    dispatch({
      type: SEND_RESET_PASSWORD_OTP_SUCCESS,
      payload: response.data.session,
    });
  } catch (error) {
    dispatch({ type: SEND_RESET_PASSWORD_OTP_FAILURE, payload: error.message });
  }
};

export const verifyResetPasswordOtp =
  ({ otp, session, newPassword, navigate }) =>
  async (dispatch) => {
    dispatch({ type: VERIFY_RESET_PASSWORD_OTP_REQUEST });
    try {
      await axios.patch(
        `${API_BASE_URL}/auth/users/reset-password/verify-otp?id=${session}`,
        { otp, password: newPassword },
      );
      dispatch({ type: VERIFY_RESET_PASSWORD_OTP_SUCCESS });
      navigate("/signin");
    } catch (error) {
      
      const msg = error.response?.data?.message || error.message;
      dispatch({ type: VERIFY_RESET_PASSWORD_OTP_FAILURE, payload: msg });
    }
  };

export const sendSigninOtp =
  ({ session, verificationType }) =>
  async (dispatch) => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/auth/two-factor/signin/send-otp?session=${session}&verificationType=${verificationType}`
      );

      return response.data;
    } catch (error) {
      const msg =
        error.response?.data?.message || "Unable to send OTP.";

      toast.error(msg);

      return null;
    }
  };

export const changePassword =
  ({ jwt, oldPassword, newPassword, navigate }) =>
  async (dispatch) => {
    dispatch({ type: CHANGE_PASSWORD_REQUEST });
    try {
      await axios.patch(
        `${API_BASE_URL}/api/users/change-password`,
        { oldPassword, newPassword },
        { headers: { Authorization: `Bearer ${jwt}` } },
      );
      dispatch({ type: CHANGE_PASSWORD_SUCCESS });
      toast.success("Password changed successfully.");
      navigate("/");
      return true;
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        "Could not change password. Please try again.";
      dispatch({ type: CHANGE_PASSWORD_FAILURE, payload: msg });
      toast.error(msg);
      return false;
    }
  };

export const sendDeleteAccountOtp = (jwt) => async (dispatch) => {
  dispatch({ type: SEND_DELETE_ACCOUNT_OTP_REQUEST });
  try {
    await axios.post(
      `${API_BASE_URL}/api/users/verification/EMAIL/send-otp`,
      {},
      { headers: { Authorization: `Bearer ${jwt}` } },
    );
    dispatch({ type: SEND_DELETE_ACCOUNT_OTP_SUCCESS });
    toast.success("OTP sent to your email.");
    return true;
  } catch (error) {
    const msg = error.response?.data?.message || "Could not send OTP.";
    dispatch({ type: SEND_DELETE_ACCOUNT_OTP_FAILURE, payload: msg });
    toast.error(msg);
    return false;
  }
};

export const deleteAccount =
  ({ jwt, reason, reasonOther, password, otp, navigate }) =>
  async (dispatch) => {
    dispatch({ type: DELETE_ACCOUNT_REQUEST });
    try {
      const response = await axios.patch(
        `${API_BASE_URL}/api/users/delete-account/confirm`,
        { reason, reasonOther, password, otp },
        { headers: { Authorization: `Bearer ${jwt}` } },
      );
      dispatch({ type: DELETE_ACCOUNT_SUCCESS });
      toast.success(response.data.message);
      dispatch(logout());
      navigate("/signin");
      return true;
    } catch (error) {
      const msg = error.response?.data?.message || "Could not delete account.";
      dispatch({ type: DELETE_ACCOUNT_FAILURE, payload: msg });
      toast.error(msg);
      return false;
    }
  };

export const verifyPassword = (jwt, password) => async (dispatch) => {
  dispatch({ type: VERIFY_PASSWORD_REQUEST });
  try {
    await axios.post(
      `${API_BASE_URL}/api/users/verify-password`,
      { password },
      { headers: { Authorization: `Bearer ${jwt}` } },
    );
    dispatch({ type: VERIFY_PASSWORD_SUCCESS });
    return true;
  } catch (error) {
    const msg = error.response?.data?.message || "Incorrect password.";
    dispatch({ type: VERIFY_PASSWORD_FAILURE, payload: msg });
    toast.error(msg);
    return false;
  }
};

export const checkDeleteEligibility = (jwt) => async (dispatch) => {
  dispatch({ type: CHECK_DELETE_ELIGIBILITY_REQUEST });
  try {
    const response = await axios.get(
      `${API_BASE_URL}/api/users/delete-account/eligibility`,
      { headers: { Authorization: `Bearer ${jwt}` } }
    );
    dispatch({ type: CHECK_DELETE_ELIGIBILITY_SUCCESS, payload: response.data });
    return response.data;
  } catch (error) {
    dispatch({ type: CHECK_DELETE_ELIGIBILITY_FAILURE, payload: error.message });
    return null;
  }
};

export const verifySignupOtp =
  ({ email, otp, navigate }) =>
  async (dispatch) => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/auth/signup/verify`,
        {
          email,
          otp,
        }
      );

      dispatch({
        type: REGISTER_SUCCESS,
        payload: {
          jwt: response.data.jwt,
        },
      });

      localStorage.setItem("jwt", response.data.jwt);

      toast.success("Email verified successfully!");

      navigate("/");

      return true;
    } catch (error) {
      const msg =
        error.response?.data?.message || "Invalid OTP.";

      toast.error(msg);

      return false;
    }
  };
