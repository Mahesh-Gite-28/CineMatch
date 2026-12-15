import { createSlice } from "@reduxjs/toolkit";

const moviesSlice = createSlice({
  name: "movies",
  initialState: {},
  reducers: {
    saveCollection(state, { payload }) {
      state[payload.path] = payload.titles;
    }
  }
});

export const { saveCollection } = moviesSlice.actions;
export default moviesSlice.reducer;
