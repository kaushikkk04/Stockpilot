import axios from "axios";
import { API_BASE_URL } from "@/Config/Api";
import {
  GET_USER_PROFILE_DETAILS_REQUEST,
  GET_USER_PROFILE_DETAILS_SUCCESS,
  GET_USER_PROFILE_DETAILS_FAILURE,
  UPDATE_USER_PROFILE_REQUEST,
  UPDATE_USER_PROFILE_SUCCESS,
  UPDATE_USER_PROFILE_FAILURE,
} from "./ActionType";

export const getUserProfileDetails = (jwt) => async (dispatch) => {
  dispatch({ type: GET_USER_PROFILE_DETAILS_REQUEST });
  try {
    const response = await axios.get(`${API_BASE_URL}/api/users/profile/details`, {
      headers: { Authorization: `Bearer ${jwt}` },
    });
    dispatch({ type: GET_USER_PROFILE_DETAILS_SUCCESS, payload: response.data });
  } catch (error) {
    dispatch({ type: GET_USER_PROFILE_DETAILS_FAILURE, payload: error.message });
  }
};

export const updateUserProfile = (jwt, profileData) => async (dispatch) => {
  dispatch({ type: UPDATE_USER_PROFILE_REQUEST });
  try {
    const response = await axios.put(`${API_BASE_URL}/api/users/profile/details`, profileData, {
      headers: { Authorization: `Bearer ${jwt}` },
    });
    dispatch({ type: UPDATE_USER_PROFILE_SUCCESS, payload: response.data });
  } catch (error) {
    dispatch({ type: UPDATE_USER_PROFILE_FAILURE, payload: error.message });
  }
};