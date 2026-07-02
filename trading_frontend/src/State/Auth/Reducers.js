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
  VERIFY_RESET_PASSWORD_OTP_FAILURE,
  VERIFY_RESET_PASSWORD_OTP_REQUEST,
  VERIFY_RESET_PASSWORD_OTP_SUCCESS,
} from "./ActionType";

const initialState = {
  user: null,
  loading: false,
  error: null,
  jwt: null,
  twoFactorAuthEnabled: false,
  session: null,
  resetPasswordSession: null,
  eleteEligibility: null,
};

const authReducer = (state = initialState, action) => {
  switch (action.type) {
    case REGISTER_REQUEST:
    case LOGIN_REQUEST:
    case GET_USER_REQUEST:
    case SEND_VERIFICATION_OTP_REQUEST:
    case ENABLE_TWO_STEP_AUTHENTICATION_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case REGISTER_SUCCESS:
    case LOGIN_SUCCESS:
      return {
        ...state,
        loading: false,
        error: null,
        jwt: action.payload.jwt || null,
        twoFactorAuthEnabled: action.payload.twoFactorAuthEnabled || false,
        session: action.payload.session || null,
      };

    case LOGIN_TWO_FACTOR_REQUIRED:
      return {
        ...state,
        loading: false,
        error: null,
        jwt: null,
        twoFactorAuthEnabled: true,
        session: action.payload.session,
      };

    case GET_USER_SUCCESS:
      return {
        ...state,
        user: action.payload,
        loading: false,
        error: null,
      };

    case SEND_VERIFICATION_OTP_SUCCESS:
      return {
        ...state,
        loading: false,
        error: null,
      };

    case LOGIN_TWO_FACTOR_OTP_REQUEST:
      return { ...state, loading: true, error: null };

    case LOGIN_TWO_FACTOR_OTP_SUCCESS:
      return {
        ...state,
        loading: false,
        jwt: action.payload,
        twoFactorAuthEnabled: false,
        session: null,
      };

    case LOGIN_TWO_FACTOR_OTP_FAILURE:
      return { ...state, loading: false, error: action.payload };

    case ENABLE_TWO_STEP_AUTHENTICATION_SUCCESS:
      return {
        ...state,
        loading: false,
        error: null,
      };

    case REGISTER_FAILURE:
    case LOGIN_FAILURE:
    case GET_USER_FAILURE:
      return { ...state, loading: false, error: action.payload };

    case SEND_VERIFICATION_OTP_FAILURE:
    case ENABLE_TWO_STEP_AUTHENTICATION_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    case SEND_RESET_PASSWORD_OTP_REQUEST:
    case VERIFY_RESET_PASSWORD_OTP_REQUEST:
      return { ...state, loading: true, error: null };

    case SEND_RESET_PASSWORD_OTP_SUCCESS:
      return { ...state, loading: false, resetPasswordSession: action.payload };

    case VERIFY_RESET_PASSWORD_OTP_SUCCESS:
      return { ...state, loading: false, resetPasswordSession: null };

    case SEND_RESET_PASSWORD_OTP_FAILURE:
    case VERIFY_RESET_PASSWORD_OTP_FAILURE:
      return { ...state, loading: false, error: action.payload };

    case LOGOUT:
      return initialState;

    case CHANGE_PASSWORD_REQUEST:
      return { ...state, loading: true, error: null };

    case CHANGE_PASSWORD_SUCCESS:
      return { ...state, loading: false, error: null };

    case CHANGE_PASSWORD_FAILURE:
      return { ...state, loading: false, error: action.payload };

    case SEND_DELETE_ACCOUNT_OTP_REQUEST:
    case DELETE_ACCOUNT_REQUEST:
      return { ...state, loading: true, error: null };

    case SEND_DELETE_ACCOUNT_OTP_SUCCESS:
    case DELETE_ACCOUNT_SUCCESS:
      return { ...state, loading: false, error: null };

    case CHECK_DELETE_ELIGIBILITY_REQUEST:
      return { ...state, loading: true, error: null };

    case CHECK_DELETE_ELIGIBILITY_SUCCESS:
      return { ...state, loading: false, deleteEligibility: action.payload };

    case CHECK_DELETE_ELIGIBILITY_FAILURE:
      return { ...state, loading: false, error: action.payload };

    case SEND_DELETE_ACCOUNT_OTP_FAILURE:
    case DELETE_ACCOUNT_FAILURE:
      return { ...state, loading: false, error: action.payload };

    default:
      return state;
  }
};

export default authReducer;
