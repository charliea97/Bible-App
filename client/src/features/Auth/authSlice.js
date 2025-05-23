import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const TOKEN = "token";

// current logged in user
export const me = createAsyncThunk("auth/me", async (__dirname, thunkAPI) => {
    const token = window.localStorage.getItem(TOKEN);
    try {
        if (token) {
            const response = await axios.get("http://localhost:10000/auth/me", {
                headers: {
                    Authorization: token
                }
            });
            return response.data;
        } else {
            return {};
        }
    } catch (error) {
        if (error.response.data) {
            return thunkAPI.rejectWithValue(error.response.data);
        } else {
            return thunkAPI.rejectWithValue("There was an issue with your request");
        }
    }
});

export const authenticate = createAsyncThunk("auth/auth", async ({ name, password, method }, thunkAPI) => {
    try {
        const response = await axios.post(`http://localhost:10000/auth/${method}`, { name, password });
        window.localStorage.setItem(TOKEN, response.data.token);
        thunkAPI.dispatch(me());
    } catch (error) {
        if (error.response.data) {
            return thunkAPI.rejectWithValue(error.response.data);
        } else {
            return "There was an issue with your request";
        }
    }
}
)

export const authenticateSlice = createSlice({
    name: "auth",
    initialState: {
        me: {},
        error: null,
    },
    reducers: {
        logout(state, action) {
            window.localStorage.removeItem(TOKEN);
            state.me = {},
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder.addCase(me.fulfilled, (state, action) => {
            state.me = action.payload;
        });
        builder.addCase(me.rejected, (state, action) => {
            state.error = action.error.message;
        });
        builder.addCase(authenticate.rejected, (state, action) => {
            state.error = action.error.message;
        })
    },
});

// export actions
export const { logout } = authenticateSlice.actions;
// export reducer
export default authenticateSlice.reducer;