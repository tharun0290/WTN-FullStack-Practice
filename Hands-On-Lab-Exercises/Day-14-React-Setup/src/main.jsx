import React, {
  useState,
  useEffect,
  useContext,
  useRef,
  createContext,
} from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./style.css";
createRoot(document.querySelector("campus-root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
