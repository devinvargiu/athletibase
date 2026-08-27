import { createTheme } from "@mui/material/styles";

declare module "@mui/material/styles" {
  interface Palette {
    surfaceContainerLowest: string;
    surfaceContainerLow: string;
    surfaceContainer: string;
    surfaceContainerHigh: string;
    surfaceContainerHighest: string;
    primaryContainer: string;
    onPrimaryContainer: string;
    secondaryContainer: string;
    onSecondaryContainer: string;
  }
  interface PaletteOptions {
    surfaceContainerLowest?: string;
    surfaceContainerLow?: string;
    surfaceContainer?: string;
    surfaceContainerHigh?: string;
    surfaceContainerHighest?: string;
    primaryContainer?: string;
    onPrimaryContainer?: string;
    secondaryContainer?: string;
    onSecondaryContainer?: string;
  }
}

// Google Expressive UI (Material Design 3 / Material You) for AthletiBase
const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#d90429", // AthletiBase Crimson
      light: "#ef233c",
      dark: "#99001a",
      contrastText: "#ffffff",
    },
    primaryContainer: "#ffe3e3",
    onPrimaryContainer: "#5c000d",
    secondary: {
      main: "#2b2d42", // Deep Indigo/Navy Slate
      light: "#4a4e69",
      dark: "#1a1a2e",
      contrastText: "#ffffff",
    },
    secondaryContainer: "#e4e6ef",
    onSecondaryContainer: "#171a2d",
    background: {
      default: "#f8f9fc",
      paper: "#ffffff",
    },
    surfaceContainerLowest: "#ffffff",
    surfaceContainerLow: "#f3f4f9",
    surfaceContainer: "#ededf4",
    surfaceContainerHigh: "#e7e8ef",
    surfaceContainerHighest: "#e1e2e9",
    success: {
      main: "#00875a",
      light: "#e3fcef",
      dark: "#005238",
      contrastText: "#ffffff",
    },
    warning: {
      main: "#d97706",
      light: "#fef3c7",
      dark: "#92400e",
      contrastText: "#ffffff",
    },
    error: {
      main: "#d90429",
      light: "#ffe4e6",
      dark: "#9f1239",
      contrastText: "#ffffff",
    },
    info: {
      main: "#0284c7",
      light: "#e0f2fe",
      dark: "#0369a1",
      contrastText: "#ffffff",
    },
    text: {
      primary: "#1a1c1e",
      secondary: "#535965",
      disabled: "#9aa0a6",
    },
    divider: "rgba(0, 0, 0, 0.07)",
  },
  shape: {
    borderRadius: 16,
  },
  typography: {
    fontFamily: ['"Plus Jakarta Sans"', '"Outfit"', '"Segoe UI"', "Roboto", "sans-serif"].join(","),
    h1: {
      fontFamily: ['"Outfit"', '"Plus Jakarta Sans"', "sans-serif"].join(","),
      fontSize: "1.875rem",
      fontWeight: 800,
      letterSpacing: "-0.025em",
      color: "#1a1c1e",
    },
    h2: {
      fontFamily: ['"Outfit"', '"Plus Jakarta Sans"', "sans-serif"].join(","),
      fontSize: "1.375rem",
      fontWeight: 700,
      letterSpacing: "-0.015em",
      color: "#1a1c1e",
    },
    h3: {
      fontSize: "1.125rem",
      fontWeight: 700,
      letterSpacing: "-0.01em",
      color: "#1a1c1e",
    },
    h4: {
      fontSize: "1rem",
      fontWeight: 700,
      color: "#1a1c1e",
    },
    subtitle1: {
      fontSize: "0.9375rem",
      fontWeight: 600,
      color: "#1a1c1e",
    },
    subtitle2: {
      fontSize: "0.8125rem",
      fontWeight: 600,
      color: "#535965",
    },
    body1: {
      fontSize: "0.9375rem",
      lineHeight: 1.5,
      color: "#1a1c1e",
    },
    body2: {
      fontSize: "0.84375rem",
      lineHeight: 1.5,
      color: "#535965",
    },
    button: {
      textTransform: "none",
      fontWeight: 600,
      letterSpacing: "0.01em",
    },
    caption: {
      fontSize: "0.75rem",
      fontWeight: 500,
      color: "#535965",
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: "#f8f9fc",
          color: "#1a1c1e",
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: "none",
          borderRadius: 16,
        },
        elevation1: {
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.04), 0 4px 12px rgba(0, 0, 0, 0.02)",
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          borderRadius: 20,
          border: "1px solid rgba(0, 0, 0, 0.06)",
          backgroundColor: "#ffffff",
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.03), 0 6px 16px rgba(0, 0, 0, 0.02)",
          transition: "transform 0.2s cubic-bezier(0.2, 0, 0, 1), box-shadow 0.2s cubic-bezier(0.2, 0, 0, 1), border-color 0.2s ease",
          "&:hover": {
            borderColor: "rgba(0, 0, 0, 0.1)",
          },
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 9999, // M3 Pill Button
          padding: "8px 20px",
          fontWeight: 600,
          fontSize: "0.875rem",
          transition: "all 0.2s cubic-bezier(0.2, 0, 0, 1)",
          "&:hover": {
            transform: "translateY(-1px)",
          },
          "&:active": {
            transform: "translateY(0)",
          },
        },
        containedPrimary: {
          backgroundColor: "#d90429",
          color: "#ffffff",
          "&:hover": {
            backgroundColor: "#b90322",
            boxShadow: "0 4px 12px rgba(217, 4, 41, 0.25)",
          },
        },
        outlined: {
          borderColor: "rgba(0, 0, 0, 0.15)",
          borderWidth: "1.5px",
          "&:hover": {
            borderWidth: "1.5px",
            borderColor: "#d90429",
            backgroundColor: "rgba(217, 4, 41, 0.04)",
          },
        },
        sizeSmall: {
          padding: "5px 14px",
          fontSize: "0.8125rem",
          borderRadius: 9999,
        },
        sizeLarge: {
          padding: "11px 26px",
          fontSize: "0.9375rem",
          borderRadius: 9999,
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          transition: "all 0.2s cubic-bezier(0.2, 0, 0, 1)",
          "&:hover": {
            backgroundColor: "rgba(0, 0, 0, 0.05)",
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 9999, // M3 Pill Shape
          fontWeight: 600,
          fontSize: "0.75rem",
          letterSpacing: "0.01em",
        },
        filled: {
          border: "1px solid transparent",
        },
        outlined: {
          borderColor: "rgba(0, 0, 0, 0.12)",
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: "outlined",
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          transition: "all 0.2s ease",
          backgroundColor: "#ffffff",
          "& fieldset": {
            borderColor: "rgba(0, 0, 0, 0.12)",
          },
          "&:hover fieldset": {
            borderColor: "rgba(0, 0, 0, 0.25)",
          },
          "&.Mui-focused fieldset": {
            borderColor: "#d90429",
            borderWidth: "2px",
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 28, // M3 Large Corner Radius
          boxShadow: "0 16px 48px rgba(0, 0, 0, 0.14)",
          padding: "8px",
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          borderRight: "1px solid rgba(0, 0, 0, 0.06)",
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.08), 0 2px 6px rgba(0, 0, 0, 0.04)",
          border: "1px solid rgba(0, 0, 0, 0.06)",
          padding: "6px",
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          fontSize: "0.875rem",
          fontWeight: 500,
          padding: "8px 12px",
          margin: "2px 0",
          "&:hover": {
            backgroundColor: "rgba(0, 0, 0, 0.04)",
          },
          "&.Mui-selected": {
            backgroundColor: "rgba(217, 4, 41, 0.08)",
            color: "#d90429",
            fontWeight: 600,
            "&:hover": {
              backgroundColor: "rgba(217, 4, 41, 0.12)",
            },
          },
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: "#1a1c1e",
          borderRadius: 8,
          fontSize: "0.75rem",
          fontWeight: 500,
          padding: "6px 10px",
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          fontSize: "0.875rem",
          fontWeight: 500,
        },
        standardSuccess: {
          backgroundColor: "#e3fcef",
          color: "#005238",
        },
        standardError: {
          backgroundColor: "#ffe4e6",
          color: "#9f1239",
        },
        standardWarning: {
          backgroundColor: "#fef3c7",
          color: "#92400e",
        },
        standardInfo: {
          backgroundColor: "#e0f2fe",
          color: "#0369a1",
        },
      },
    },
  },
});

export default theme;
