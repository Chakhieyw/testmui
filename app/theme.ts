import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#3f51b5" },
    secondary: { main: "#f50057" },
    background: { default: "#f5f6fa" },
  },
  typography: {
    fontFamily: "Roboto, Arial, Helvetica, sans-serif",
    h4: { fontWeight: 700 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { textTransform: "none", fontWeight: 600 },
      },
    },
    MuiTextField: {
      defaultProps: { size: "small" },
    },
    MuiFormControlLabel: {
      styleOverrides: {
        label: { fontSize: "0.875rem" },
      },
    },
  },
});

export default theme;
