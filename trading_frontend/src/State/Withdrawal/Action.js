import axios from "axios";
import {
  ADD_PAYMENT_DETAILS_FAILURE,
  ADD_PAYMENT_DETAILS_REQUEST,
  ADD_PAYMENT_DETAILS_SUCCESS,
  GET_ALL_WITHDRAWAL_FAILURE,
  GET_ALL_WITHDRAWAL_REQUEST,
  GET_ALL_WITHDRAWAL_SUCCESS,
  GET_PAYMENT_DETAILS_FAILURE,
  GET_PAYMENT_DETAILS_REQUEST,
  GET_PAYMENT_DETAILS_SUCCESS,
  GET_WITHDRAWAL_HISTORY_FAILURE,
  GET_WITHDRAWAL_HISTORY_REQUEST,
  GET_WITHDRAWAL_HISTORY_SUCCESS,
  UPDATE_PAYMENT_DETAILS_FAILURE,
  UPDATE_PAYMENT_DETAILS_REQUEST,
  UPDATE_PAYMENT_DETAILS_SUCCESS,
  WITHDRAWAL_FAILURE,
  WITHDRAWAL_PROCEED_FAILURE,
  WITHDRAWAL_PROCEED_REQUEEST,
  WITHDRAWAL_PROCEED_SUCCESS,
  WITHDRAWAL_REQUEST,
  WITHDRAWAL_SUCCESS,
} from "./ActionType";
import api, { API_BASE_URL } from "@/Config/Api";
import { toast } from "sonner";



export const withdrawalRequest = ({ amount, jwt }) =>
  async (dispatch) => {
    dispatch({ type: WITHDRAWAL_REQUEST });
    try {
      const response = await api.post(
        `${API_BASE_URL}/api/withdrawal/${amount}`,
        null,
        {
          headers: {
            Authorization: `Bearer ${jwt}`,
          },
        }
      );

      dispatch({ type: WITHDRAWAL_SUCCESS, payload: response.data });
      toast.success("Withdrawal request submitted successfully.");
    } catch (error) {
      
      dispatch({ type: WITHDRAWAL_FAILURE, payload: error.message });
    }
  };

export const proceedWithdrawal = ({ id, jwt, accept }) =>
  async (dispatch) => {
    dispatch({ type: WITHDRAWAL_PROCEED_REQUEEST });
    try {
      const response = await api.patch(
        `${API_BASE_URL}/api/admin/withdrawal/${id}/proceed/${accept}`,
        null,
        {
          headers: {
            Authorization: `Bearer ${jwt}`,
          },
        }
      );
      
      dispatch({ type: WITHDRAWAL_PROCEED_SUCCESS, payload: response.data });
    } catch (error) {
      
      dispatch({ type: WITHDRAWAL_PROCEED_FAILURE, payload: error.message });
    }
  };

export const getWithdrawalHistory = ({ jwt }) =>
  async (dispatch) => {
    dispatch({ type: GET_WITHDRAWAL_HISTORY_REQUEST });
    try {
      const response = await api.get(`${API_BASE_URL}/api/withdrawal`, {
        headers: {
          Authorization: `Bearer ${jwt}`,
        },
      });
      
      dispatch({
        type: GET_WITHDRAWAL_HISTORY_SUCCESS,
        payload: response.data,
      });
    } catch (error) {
      
      dispatch({
        type: GET_WITHDRAWAL_HISTORY_FAILURE,
        payload: error.message,
      });
    }
  };

export const getAllWithdrawalRequest = ({jwt}) => async (dispatch) => {
  dispatch({ type: GET_ALL_WITHDRAWAL_REQUEST });
  try {
    const response = await api.get(`${API_BASE_URL}/api/admin/withdrawal`, {
      headers: {
        Authorization: `Bearer ${jwt}`,
      },
    });
    
    dispatch({ type: GET_ALL_WITHDRAWAL_SUCCESS, payload: response.data });
  } catch (error) {
    
    dispatch({ type: GET_ALL_WITHDRAWAL_FAILURE, payload: error.message });
  }
};

export const addPaymentDetails =
  ({ paymentDetails, jwt }) =>
  async (dispatch) => {
    dispatch({ type: ADD_PAYMENT_DETAILS_REQUEST });
    try {
      const response = await api.post(
        `${API_BASE_URL}/api/payment-details`,
        paymentDetails,
        {
          headers: {
            Authorization: `Bearer ${jwt}`,
          },
        }
      );
      
      dispatch({ type: ADD_PAYMENT_DETAILS_SUCCESS, payload: response.data });
    } catch (error) {
      
      dispatch({ type: ADD_PAYMENT_DETAILS_FAILURE, payload: error.message });
    }
  };

export const getPaymentDetails =
  ({ jwt }) =>
  async (dispatch) => {
    dispatch({ type: GET_PAYMENT_DETAILS_REQUEST });
    try {
      const response = await api.get(`${API_BASE_URL}/api/payment-details`, {
        headers: {
          Authorization: `Bearer ${jwt}`,
        },
      });
      
      dispatch({ type: GET_PAYMENT_DETAILS_SUCCESS, payload: response.data });
    } catch (error) {
      
      dispatch({ type: GET_PAYMENT_DETAILS_FAILURE, payload: error.message });
    }
  };

  export const updatePaymentDetails =
  ({ paymentDetails, jwt }) =>
  async (dispatch) => {
    dispatch({
      type: UPDATE_PAYMENT_DETAILS_REQUEST,
    });

    try {
      const response = await api.put(
        "/api/payment-details",
        paymentDetails,
        {
          headers: {
            Authorization: `Bearer ${jwt}`,
          },
        },
      );

      dispatch({
        type: UPDATE_PAYMENT_DETAILS_SUCCESS,
        payload: response.data,
      });

      toast.success("Payment details updated successfully.");
    } catch (error) {
      dispatch({
        type: UPDATE_PAYMENT_DETAILS_FAILURE,
        payload: error.message,
      });

      toast.error("Failed to update payment details.");
    }
  };
