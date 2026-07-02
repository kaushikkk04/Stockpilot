import api from "@/Config/Api";
import {
  SEND_MESSAGE_REQUEST,
  SEND_MESSAGE_SUCCESS,
  SEND_MESSAGE_FAILURE,
} from "./ActionType";

export const sendMessage =
  ({ message }) =>
  async (dispatch) => {
    
    dispatch({
      type: SEND_MESSAGE_REQUEST,
    });

    try {
      const response = await api.post(
        "/api/chat",
        { message },
        { headers: { Authorization: `Bearer ${localStorage.getItem("jwt")}` } },
      );

    

      dispatch({
        type: SEND_MESSAGE_SUCCESS,
        payload: {
          question: message,
          answer: response.data.response,
        },
      });
    } catch (error) {
    
      dispatch({
        type: SEND_MESSAGE_FAILURE,
        payload: error.message,
      });
    }
  };
