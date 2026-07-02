import axios from "axios";
import * as types from "./ActionType";
import { API_BASE_URL } from "@/Config/Api";

export const getAssetById =
  ({ assetId, jwt }) =>
  async (dispatch) => {
    dispatch({ type: types.GET_ASSET_REQUEST });
    try {
      const response = await axios.get(`${API_BASE_URL}/api/assets/${assetId}`, {
        headers: {
          Authorization: `Bearer ${jwt}`,
        },
      });
      
      dispatch({ type: types.GET_ASSET_SUCCESS, payload: response.data });
    } catch (error) {
    
      dispatch({ type: types.GET_ASSET_FAILURE, error: error.message });
    }
  };

export const getAssetDetails =
  ({ coinId, jwt }) =>
  async (dispatch) => {
    dispatch({ type: types.GET_ASSET_DETAILS_REQUEST });
    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/asset/coin/${coinId}/user`,
        {
          headers: {
            Authorization: `Bearer ${jwt}`,
          },
        }
      );
      
      dispatch({
        type: types.GET_ASSET_DETAILS_SUCCESS,
        payload: response.data,
      });
    } catch (error) {
      dispatch({ type: types.GET_ASSET_DETAILS_FAILURE, error: error.message });
    }
  };

export const getUserAssets =
  ({ jwt }) =>
  async (dispatch) => {
    dispatch({ type: types.GET_USER_ASSETS_REQUEST });
    try {
      const response = await axios.get(`${API_BASE_URL}/api/asset`, {
        headers: {
          Authorization: `Bearer ${jwt}`,
        },
      });
      
      dispatch({ type: types.GET_USER_ASSETS_SUCCESS, payload: response.data });
    } catch (error) {
      
      dispatch({ type: types.GET_USER_ASSETS_FAILURE, error: error.message });
    }
  };
