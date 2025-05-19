import { configureStore } from "@reduxjs/toolkit";
import logger from "redux-logger";
import bibleReducer from "../features/Home/homeSlice";

const store = configureStore({
    reducer: {
        bible: bibleReducer
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(logger)
});

export default store;
export * from "../features/Home/homeSlice";