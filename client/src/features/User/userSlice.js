import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const TOKEN = "token";

// fetch single user
export const fetchSinglePlayer = createAsyncThunk("/user/fetchOne", async (id) => {
    try {
        const response = await axios.get(`http://localhost:10000/user/${id}`);
        return response.data;
    } catch(error) {
        return error.response.data;
    }
});

// edit single player
export const editSinglePlayer = createAsyncThunk("/user/editOne", async ({ id, name, password, photo }) => {
    const token = window.localStorage.getItem(TOKEN);
    try {
        if (token) {
            const response = await axios.put(`http://localhost:10000/user/${id}`, { name, password, photo }, {
                headers: {
                    Authorization: token
                }
            });
            return response.data;
        }
    } catch(error) {
        return error.response.data;
    }
});

// Add verse to the favorites list
export const addVerseToFavorites = createAsyncThunk("/user/addVerse", async ({ id, verse }) => {
    const token = window.localStorage.getItem(token);
    try {
        if (token) {
            const response = await axios.put(`http://localhost:10000/user/${id}/add`, { verse }, {
                headers: {
                    Authorization: token
                }
            });
            return response.data;
        }
    } catch(error) {
        return error.response.data;
    }
});

// Remove verse from favortes list
export const removeVerseFromFavorites = createAsyncThunk("/user/removeVerse", async ({ id, verse }) => {
    const token = window.localStorage.getItem(token);
    try {
        if (token) {
            const response = await axios.put(`http://localhost:10000/user/${id}/remove`, { verse }, {
                headers: {
                    Authorization: token
                }
            });
            return response.data;
        }
    } catch(error) {
        return error.response.data;
    }
});

// User Slice
export const userSlice = createSlice({
    name: "user",
    initialState: {
        user: {},
        loading: false,
        error: null
    },
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(fetchSinglePlayer.fulfilled, (state, action) => {
            state.user = action.payload;
        });
        builder.addCase(editSinglePlayer.fulfilled, (state, action) => {
            state.user = action.payload;
        });
        builder.addCase(addVerseToFavorites.fulfilled, (state, action) => {
            state.user = action.payload;
        });
        builder.addCase(removeVerseFromFavorites.fulfilled, (state, action) => {
            state.user = action.payload;
        });
    },
});

// export actions
export const {} = userSlice.actions;
// export reducer
export default userSlice.reducer;