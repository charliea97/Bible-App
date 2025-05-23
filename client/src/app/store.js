import { configureStore } from "@reduxjs/toolkit";
import logger from "redux-logger";
import bibleReducer from "../features/Home/homeSlice";
import authReducer from "../features/Auth/authSlice";
import userReducer from "../features/User/userSlice";

const store = configureStore({
    reducer: {
        bible: bibleReducer,
        auth: authReducer,
        user: userReducer
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(logger)
});

export default store;
export * from "../features/Home/homeSlice";
export * from "../features/Auth/authSlice";
export * from "../features/User/userSlice";