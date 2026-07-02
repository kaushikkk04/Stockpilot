import {
  GET_USER_PROFILE_DETAILS_REQUEST,
  GET_USER_PROFILE_DETAILS_SUCCESS,
  GET_USER_PROFILE_DETAILS_FAILURE,
  UPDATE_USER_PROFILE_REQUEST,
  UPDATE_USER_PROFILE_SUCCESS,
  UPDATE_USER_PROFILE_FAILURE,
} from "./ActionType";

const initialState = {
  profile: null,
  loading: false,
  error: null,
  updateSuccess: false,
};

const userProfileReducer = (state = initialState, action) => {
  switch (action.type) {
    case GET_USER_PROFILE_DETAILS_REQUEST:
    case UPDATE_USER_PROFILE_REQUEST:
      return { ...state, loading: true, error: null, updateSuccess: false };

    case GET_USER_PROFILE_DETAILS_SUCCESS:
      return { ...state, loading: false, profile: action.payload };

    case UPDATE_USER_PROFILE_SUCCESS:
      return { ...state, loading: false, profile: action.payload, updateSuccess: true };

    case GET_USER_PROFILE_DETAILS_FAILURE:
    case UPDATE_USER_PROFILE_FAILURE:
      return { ...state, loading: false, error: action.payload };

    default:
      return state;
  }
};

export default userProfileReducer;