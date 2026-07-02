import axios from "axios";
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
  SET_HOME_DISPLAY_COIN_SUCCESS,
} from "./ActionType";
import api, { API_BASE_URL } from "@/Config/Api";

const CACHE_DURATION = 2 * 60 * 1000; // 2 minutes

export const getCoinList = (page) => async (dispatch, getState) => {
  const { coin } = getState();

  const cachedPage = coin.coinListCache[page];
  const lastFetched = coin.lastFetched.coinList[page];

  if (cachedPage && lastFetched && Date.now() - lastFetched < CACHE_DURATION) {
    

    dispatch({
      type: FETCH_COIN_LIST_SUCCESS,
      payload: {
        page,
        data: cachedPage,
      },
    });

    return;
  }

  dispatch({ type: FETCH_COIN_LIST_REQUEST });

  try {
    const { data } = await axios.get(`${API_BASE_URL}/coins?page=${page}`);

    dispatch({
      type: FETCH_COIN_LIST_SUCCESS,
      payload: {
        page,
        data,
      },
    });
  } catch (error) {
    dispatch({
      type: FETCH_COIN_LIST_FAILURE,
      payload: error.message,
    });
  }
};

export const getTop50CoinList = () => async (dispatch, getState) => {
  const { coin } = getState();
  const lastFetched = coin.lastFetched.top50;

  if (
    lastFetched &&
    Date.now() - lastFetched < CACHE_DURATION &&
    coin.top50.length > 0
  ) {
    
    return;
  }

  dispatch({ type: FETCH_TOP_50_COINS_REQUEST });

  try {
    const response = await axios.get(`${API_BASE_URL}/coins/top50`);
    dispatch({ type: FETCH_TOP_50_COINS_SUCCESS, payload: response.data });
    
  } catch (error) {
  
    dispatch({ type: FETCH_TOP_50_COINS_FAILURE, payload: error.message });
  }
};

export const fetchMarketChart =
  ({ coinId, days, jwt }) =>
  async (dispatch, getState) => {
    const { coin } = getState();

    const cacheKey = `${coinId}-${days}`;
    const cache = coin.marketChartCache[cacheKey];

    // Use cached data if it's still valid
    if (cache && Date.now() - cache.lastFetched < CACHE_DURATION) {
      

      dispatch({
        type: FETCH_MARKET_CHART_SUCCESS,
        payload: {
          prices: cache.data,
          cacheKey,
        },
      });

      return;
    }

    dispatch({ type: FETCH_MARKET_CHART_REQUEST });

    try {
      const response = await api.get(
        `${API_BASE_URL}/coins/${coinId}/chart?days=${days}`,
        {
          headers: {
            Authorization: `Bearer ${jwt}`,
          },
        },
      );

      

      dispatch({
        type: FETCH_MARKET_CHART_SUCCESS,
        payload: {
          prices: response.data.prices,
          cacheKey,
        },
      });

      
    } catch (error) {
    

      dispatch({
        type: FETCH_MARKET_CHART_FAILURE,
        payload: error.message,
      });
    }
  };

export const fetchCoinById = (coinId) => async (dispatch) => {
  dispatch({ type: FETCH_COIN_BY_ID_REQUEST });

  try {
    const response = await axios.get(`${API_BASE_URL}/coins/${coinId}`);
    dispatch({ type: FETCH_COIN_BY_ID_SUCCESS, payload: response.data });
  } catch (error) {
    
    dispatch({ type: FETCH_COIN_BY_ID_FAILURE, payload: error.message });
  }
};

export const fetchCoinDetails =
  ({ coinId, jwt }) =>
  async (dispatch, getState) => {
    const { coin } = getState();

  

    // Use cached data if available
    if (coin.coinDetailsCache[coinId]) {
      

      dispatch({
        type: FETCH_COIN_DETAILS_SUCCESS,
        payload: coin.coinDetailsCache[coinId],
      });

      // Return cached coin
      return coin.coinDetailsCache[coinId];
    }

    dispatch({ type: FETCH_COIN_DETAILS_REQUEST });

    try {
      const response = await api.get(`/coins/details/${coinId}`, {
        headers: {
          Authorization: `Bearer ${jwt}`,
        },
      });

      dispatch({
        type: FETCH_COIN_DETAILS_SUCCESS,
        payload: response.data,
      });

      

      // Return fetched coin
      return response.data;
    } catch (error) {
      

      dispatch({
        type: FETCH_COIN_DETAILS_FAILURE,
        payload: error.message,
      });

      return null;
    }
  };

export const getTopGainers = () => async (dispatch, getState) => {
  const { coin } = getState();
  const lastFetched = coin.lastFetched.topGainers;

  if (
    lastFetched &&
    Date.now() - lastFetched < CACHE_DURATION &&
    coin.topGainers.length > 0
  ) {
    
    return;
  }

  dispatch({ type: FETCH_TOP_GAINERS_REQUEST });

  try {
    const response = await axios.get(`${API_BASE_URL}/coins/top-gainers`);
    
    dispatch({ type: FETCH_TOP_GAINERS_SUCCESS, payload: response.data });
    
  } catch (error) {
    dispatch({ type: FETCH_TOP_GAINERS_FAILURE, payload: error.message });
    
  }
};

export const getTopLosers = () => async (dispatch, getState) => {
  const { coin } = getState();
  const lastFetched = coin.lastFetched.topLosers;

  if (
    lastFetched &&
    Date.now() - lastFetched < CACHE_DURATION &&
    coin.topLosers.length > 0
  ) {
  
    return;
  }

  dispatch({ type: FETCH_TOP_LOSERS_REQUEST });

  try {
    const response = await axios.get(`${API_BASE_URL}/coins/top-losers`);
    dispatch({ type: FETCH_TOP_LOSERS_SUCCESS, payload: response.data });
    
  } catch (error) {
    dispatch({ type: FETCH_TOP_LOSERS_FAILURE, payload: error.message });
    
  }
};

export const searchCoins = (keyword) => async (dispatch) => {
  dispatch({ type: FETCH_COIN_LIST_REQUEST });

  try {
    const response = await axios.get(
      `${API_BASE_URL}/coins/search?q=${keyword}`,
    );
    dispatch({ type: FETCH_COIN_LIST_SUCCESS, payload: response.data });
  } catch (error) {
    dispatch({ type: FETCH_COIN_LIST_FAILURE, payload: error.message });
  }
};

export const setHomeDisplayCoin =
  ({ coinId, jwt }) =>
  async (dispatch, getState) => {
    const { coin } = getState();

    let coinData = coin.coinDetailsCache[coinId];

    if (!coinData) {
      try {
        const response = await api.get(`/coins/details/${coinId}`, {
          headers: {
            Authorization: `Bearer ${jwt}`,
          },
        });

        coinData = response.data;
      } catch (error) {
        return;
      }
    }

    dispatch({
      type: SET_HOME_DISPLAY_COIN_SUCCESS,
      payload: coinData,
    });
  };
