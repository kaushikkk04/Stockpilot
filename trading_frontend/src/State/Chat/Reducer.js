import {
  SEND_MESSAGE_FAILURE,
  SEND_MESSAGE_REQUEST,
  SEND_MESSAGE_SUCCESS,
} from "./ActionType";

const initialState = {
  chats: [],
  loading: false,
  error: null,
};

const chatReducer = (
  state = initialState,
  action
) => {
  switch (action.type) {
    case SEND_MESSAGE_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case SEND_MESSAGE_SUCCESS:
      return {
        ...state,
        loading: false,
        error: null,
        chats: [
          ...state.chats,
          action.payload,
        ],
      };

    case SEND_MESSAGE_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    default:
      return state;
  }
};

export default chatReducer;