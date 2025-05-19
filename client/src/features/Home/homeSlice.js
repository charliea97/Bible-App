import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchRandomBibleVerse = createAsyncThunk("/verse", async () => {
    try {
        const response = await axios.get(`http://localhost:10000/bible`);
        return response.data;
    } catch (error) {
        console.log("Thunk Error");
        return error.response.data;
    }
});

// verse slice
export const bibleSlice = createSlice({
    name: "bible",
    initialState: {
        verse: {},
        error: null
    },
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(fetchRandomBibleVerse.fulfilled, (state, action) => {
            state.verse = action.payload;
        });
        builder.addCase(fetchRandomBibleVerse.rejected, (state, action) => {
            state.error = action.error;
        });
    },
});

// export actions
export const {} = bibleSlice.actions;
// export reducers
export default bibleSlice.reducer;