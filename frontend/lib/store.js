import { configureStore } from "@reduxjs/toolkit";
import researchReducer from "./researchSlice";

export const makeStore = () =>
  configureStore({
    reducer: { research: researchReducer },
  });
