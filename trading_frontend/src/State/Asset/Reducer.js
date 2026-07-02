import * as types from "./ActionType";

const initialState = {
  asset: null,
  userAssets: [],
  loading: false,
  error: null,
  assetDetails: null,
};

const assetReducer = (state = initialState, action) => {
  switch (action.type) {
    case types.GET_ASSET_REQUEST:
    case types.GET_USER_ASSETS_REQUEST:
    case types.GET_ASSET_DETAILS_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
      };
    case types.GET_ASSET_SUCCESS:
      return {
        ...state,
        loading: false,
        asset: action.payload,
      };
    case types.GET_ASSET_DETAILS_SUCCESS:
      return {
        ...state,
        loading: false,
        assetDetails: action.payload,
      };
    case types.GET_USER_ASSETS_SUCCESS:
      return {
        ...state,
        userAssets: action.payload,
        loading: false,
      };
    case types.GET_ASSET_FAILURE:
    case types.GET_USER_ASSETS_FAILURE:
    case types.GET_ASSET_DETAILS_FAILURE:
      return {
        ...state,
        error: action.error,
        loading: false,
      };
    default:
      return state;
  }
};

export default assetReducer;
