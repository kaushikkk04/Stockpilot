import axios from "axios";
import * as types from "./ActionType";
import { API_BASE_URL } from "@/Config/Api";
import { toast } from "sonner";



export const getUserWallet = (jwt) => async (dispatch) => {
  dispatch({ type: types.GET_USER_WALLET_REQUEST });

  try {
    const response = await axios.get(`${API_BASE_URL}/api/wallet`, {
      headers: {
        Authorization: `Bearer ${jwt}`,
      },
    });

    
    dispatch({ type: types.GET_USER_WALLET_SUCCESS, payload: response.data });
    
  } catch (error) {
    
    dispatch({ type: types.GET_USER_WALLET_FAILURE, payload: error.message });
  }
};

export const getWalletTransactions = (jwt) => async (dispatch) => {
  dispatch({ type: types.GET_WALLET_TRANSACTION_REQUEST });

  try {
    const response = await axios.get(`${API_BASE_URL}/api/transactions`, {
      headers: {
        Authorization: `Bearer ${jwt}`,
      },
    });
    
    dispatch({
      type: types.GET_WALLET_TRANSACTION_SUCCESS,
      payload: response.data,
    });
  } catch (error) {
    
    dispatch({
      type: types.GET_WALLET_TRANSACTION_FAILURE,
      payload: error.message,
    });
  }
};

export const depositMoney = ({ jwt, orderId, paymentId, navigate }) =>
  async (dispatch) => {
    dispatch({ type: types.DEPOSIT_MONEY_REQUEST });
    

    try {
      const response = await axios.put(`${API_BASE_URL}/api/wallet/deposit`, null, {
        headers: {
          Authorization: `Bearer ${jwt}`,
        },
        params: {
          order_id: orderId,
          payment_id: paymentId,
        },
      });
      
      dispatch({ type: types.DEPOSIT_MONEY_SUCCESS, payload: response.data });
      navigate("/wallet");
    } catch (error) {
      
      dispatch({ type: types.DEPOSIT_MONEY_FAILURE, payload: error.message });
    }
  };

export const paymentHandler =
  ({ jwt, amount, paymentMethod }) =>
  async (dispatch) => {
    dispatch({ type: types.DEPOSIT_MONEY_REQUEST });

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/payment/${paymentMethod}/amount/${amount}`,
        null,
        {
          headers: {
            Authorization: `Bearer ${jwt}`,
          },
        }
      );

      dispatch({
        type: types.DEPOSIT_MONEY_SUCCESS,
        payload: response.data,
      });

      if (response.data.payment_url) {
        window.location.href = response.data.payment_url;
      } else {
        toast.error("Payment URL not received.");
        return false;
      }

      return true;
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.response?.data ||
        "Unable to initiate payment.";

      dispatch({
        type: types.DEPOSIT_MONEY_FAILURE,
        payload: msg,
      });

      toast.error(msg);

      return false;
    }
  };

export const transferMoney = ({ jwt, walletId, reqData }) =>
  async (dispatch) => {
    dispatch({ type: types.TRANSFER_MONEY_REQUEST });

    try {
      const response = await axios.put(
        `${API_BASE_URL}/api/wallet/${walletId}/transfer`,
        reqData,
        {
          headers: {
            Authorization: `Bearer ${jwt}`,
          },
        }
      );

      dispatch({
        type: types.TRANSFER_MONEY_SUCCESS,
        payload: response.data,
      });

      toast.success("Money transferred successfully.");

      return true; // <-- success
    } catch (error) {
      dispatch({
        type: types.TRANSFER_MONEY_FAILURE,
        payload:
          error.response?.data?.message ||
          error.response?.data ||
          error.message,
      });

      toast.error(
        error.response?.data?.message ||
          error.response?.data ||
          "Money transfer failed."
      );

      return false; // <-- failed
    }
  };
