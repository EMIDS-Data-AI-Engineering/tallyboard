import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/tailwind.css";
import App from "./App";
import { findRootElement } from "./rootElement";

createRoot(findRootElement(document)).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
