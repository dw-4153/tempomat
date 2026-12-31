import React from "react";
import ReactDOM from "react-dom/client";
import { MantineProvider } from "@mantine/core";
import "@mantine/core/styles.css";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/manrope/800.css";
import App from "./App.jsx";

const motyw = {
  fontFamily: "Manrope, system-ui, sans-serif",
  headings: { fontFamily: "Manrope, system-ui, sans-serif" },
  primaryColor: "blue",
  defaultRadius: "md",
};

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <MantineProvider theme={motyw} defaultColorScheme="light">
      <App />
    </MantineProvider>
  </React.StrictMode>
);
