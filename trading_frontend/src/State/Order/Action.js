import axios from "axios";
import * as types from "./ActionType";
import { API_BASE_URL } from "@/Config/Api";
import { toast } from "sonner";

export const payOrder =
  ({ jwt, orderData }) =>
  async (dispatch) => {
    dispatch({ type: types.PAY_ORDER_REQUEST });

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/orders/pay`,
        orderData,
        {
          headers: {
            Authorization: `Bearer ${jwt}`,
          },
        },
      );
      
      dispatch({ type: types.PAY_ORDER_SUCCESS, payload: response.data });
      if (orderData.orderType === "BUY") {
        toast.success("Coin purchased successfully!");
      } else {
        toast.success("Coin sold successfully!");
      }
    } catch (error) {
      
      dispatch({ type: types.PAY_ORDER_FAILURE, payload: error.message });
      toast.error(error.response?.data?.message || "Transaction failed.");
    }
  };

export const getOrderById =
  ({ jwt, orderId }) =>
  async (dispatch) => {
    dispatch({ type: types.GET_ORDER_REQUEST });

    try {
      const response = await axios.get(`${API_BASE_URL}/api/order/${orderId}`, {
        headers: {
          Authorization: `Bearer ${jwt}`,
        },
      });
      
      dispatch({ type: types.GET_ORDER_SUCCESS, payload: response.data });
    } catch (error) {
      
      dispatch({ type: types.GET_ORDER_FAILURE, payload: error.message });
    }
  };

export const getAllUserOrders =
  ({ jwt, orderType, assetSymbol }) =>
  async (dispatch) => {
    dispatch({ type: types.GET_ALL_ORDERS_REQUEST });

    try {
      const response = await axios.get(`${API_BASE_URL}/api/orders`, {
        headers: {
          Authorization: `Bearer ${jwt}`,
        },
        params: {
          order_type: orderType,
          asset_symbol: assetSymbol,
        },
      });
    
      dispatch({ type: types.GET_ALL_ORDERS_SUCCESS, payload: response.data });
    } catch (error) {
      
      dispatch({ type: types.GET_ALL_ORDERS_FAILURE, payload: error.message });
    }
  };
