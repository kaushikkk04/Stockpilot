import {
  FETCH_COIN_BY_ID_FAILURE,
  FETCH_COIN_BY_ID_REQUEST,
  FETCH_COIN_BY_ID_SUCCESS,
  FETCH_COIN_DETAILS_FAILURE,
  FETCH_COIN_DETAILS_REQUEST,
  FETCH_COIN_DETAILS_SUCCESS,
  FETCH_COIN_LIST_FAILURE,
  FETCH_COIN_LIST_REQUEST,
  FETCH_COIN_LIST_SUCCESS,
  FETCH_MARKET_CHART_FAILURE,
  FETCH_MARKET_CHART_REQUEST,
  FETCH_MARKET_CHART_SUCCESS,
  FETCH_TOP_50_COINS_FAILURE,
  FETCH_TOP_50_COINS_REQUEST,
  FETCH_TOP_50_COINS_SUCCESS,
  FETCH_TOP_GAINERS_FAILURE,
  FETCH_TOP_GAINERS_REQUEST,
  FETCH_TOP_GAINERS_SUCCESS,
  FETCH_TOP_LOSERS_FAILURE,
  FETCH_TOP_LOSERS_REQUEST,
  FETCH_TOP_LOSERS_SUCCESS,
  SEARCH_COIN_FAILURE,
  SEARCH_COIN_REQUEST,
  SEARCH_COIN_SUCCESS,
  SET_HOME_DISPLAY_COIN,
  SET_HOME_DISPLAY_COIN_SUCCESS,
} from "./ActionType";

const initialState = {
  coinList: [],
  coinListCache: {},
  top50: [],
  topGainers: [],
  topLosers: [],
  searchCoinList: [],
  marketChart: { data: [], loading: false },
  marketChartCache: {},
  coinById: null,
  coinDetails: null,
  homeDisplayCoin: null,
  coinDetailsCache: {},
  loading: false,
  error: null,
  lastFetched: {
    coinList: {},
    top50: null,
    topGainers: null,
    topLosers: null,
  },
};

const coinReducer = (state = initialState, action) => {
  switch (action.type) {
    case FETCH_COIN_LIST_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
        coinList: [],
      };
    case FETCH_COIN_BY_ID_REQUEST:
    case FETCH_COIN_DETAILS_REQUEST:
    case FETCH_TOP_50_COINS_REQUEST:
    case FETCH_TOP_GAINERS_REQUEST:
    case FETCH_TOP_LOSERS_REQUEST:
    case SEARCH_COIN_REQUEST:
      return { ...state, loading: true, error: null };

    case FETCH_MARKET_CHART_REQUEST:
      return {
        ...state,
        marketChart: { loading: true, data: [] },
        error: null,
      };

    case FETCH_COIN_LIST_SUCCESS:
      return {
        ...state,
        coinList: action.payload.data,
        coinListCache: {
          ...state.coinListCache,
          [action.payload.page]: action.payload.data,
        },
        loading: false,
        error: null,
        lastFetched: {
          ...state.lastFetched,
          coinList: {
            ...state.lastFetched.coinList,
            [action.payload.page]: Date.now(),
          },
        },
      };

    case FETCH_TOP_50_COINS_SUCCESS:
      return {
        ...state,
        top50: action.payload,
        loading: false,
        error: null,
        lastFetched: { ...state.lastFetched, top50: Date.now() },
      };

    case FETCH_TOP_GAINERS_SUCCESS:
      return {
        ...state,
        topGainers: action.payload,
        loading: false,
        error: null,
        lastFetched: { ...state.lastFetched, topGainers: Date.now() },
      };

    case FETCH_TOP_LOSERS_SUCCESS:
      return {
        ...state,
        topLosers: action.payload,
        loading: false,
        error: null,
        lastFetched: { ...state.lastFetched, topLosers: Date.now() },
      };

    case FETCH_MARKET_CHART_SUCCESS:
      return {
        ...state,
        marketChart: {
          loading: false,
          data: action.payload.prices,
        },
        marketChartCache: {
          ...state.marketChartCache,
          [action.payload.cacheKey]: {
            data: action.payload.prices,
            lastFetched: Date.now(),
          },
        },
        error: null,
      };

    case SEARCH_COIN_SUCCESS:
      return {
        ...state,
        searchCoinList: action.payload.coins,
        loading: false,
        error: null,
      };

    case FETCH_COIN_DETAILS_SUCCESS:
      return {
        ...state,
        coinDetails: action.payload,
        coinDetailsCache: {
          ...state.coinDetailsCache,
          [action.payload.id]: action.payload,
        },
        loading: false,
        error: null,
      };

    case FETCH_MARKET_CHART_FAILURE:
      return {
        ...state,
        marketChart: { loading: false, data: [] },
      };

    case FETCH_COIN_LIST_FAILURE:
    case SEARCH_COIN_FAILURE:
    case FETCH_COIN_BY_ID_FAILURE:
    case FETCH_COIN_DETAILS_FAILURE:
    case FETCH_TOP_50_COINS_FAILURE:
    case FETCH_TOP_GAINERS_FAILURE:
    case FETCH_TOP_LOSERS_FAILURE:
      return { ...state, loading: false, error: action.payload };

    case SET_HOME_DISPLAY_COIN_SUCCESS:
      return {
        ...state,
        homeDisplayCoin: action.payload,
        coinDetailsCache: {
          ...state.coinDetailsCache,
          [action.payload.id]: action.payload,
        },
      };

    default:
      return state;
  }
};

export default coinReducer;
