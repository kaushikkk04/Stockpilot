import { applyMiddleware, combineReducers, legacy_createStore } from "redux";
import { thunk } from "redux-thunk";
import authReducer from "./Auth/Reducers";
import coinReducer from "./Coin/Reducer";
import walletReducer from "./Wallet/Reducer";
import withdrawalReducer from "./Withdrawal/Reducer";
import orderReducer from "./Order/Reducer";
import assetReducer from "./Asset/Reducer";
import { watchlistReducer } from "./Watchlist/Reducer";
import chatReducer from "./Chat/Reducer";
import userProfileReducer from "./UserProfile/Reducer";


const rootReducer = combineReducers({
    auth: authReducer,
    coin: coinReducer,
    wallet: walletReducer,
    withdrawal: withdrawalReducer,
    order: orderReducer,
    asset: assetReducer,
    watchlist: watchlistReducer,
    chat: chatReducer,
    userProfile: userProfileReducer
})


export const store = legacy_createStore(rootReducer, applyMiddleware(thunk))