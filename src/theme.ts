import { createTheme, responsiveFontSizes } from "@mui/material/styles";

let theme = createTheme({
    palette: {
        mode: "dark",
        background: {
            default: "#000000",
            paper: "#111111",
        },
        primary: {
            main: "#ffffff",
            contrastText: "#000000",
        },
        secondary: {
            main: "#bdbdbd",
            contrastText: "#000000",
        },
        text: {
            primary: "#ffffff",
            secondary: "#d0d0d0",
        },
        divider: "rgba(255, 255, 255, 0.12)",
    },
    shape: {
        borderRadius: 12,
    },
    typography: {
        fontFamily:
            'var(--font-geist-sans), "Segoe UI", system-ui, -apple-system, sans-serif',
        fontSize: 16,
        fontWeightRegular: 400,
        fontWeightMedium: 500,
        fontWeightBold: 600,
        h1: {
            fontWeight: 600,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
        },
        h2: {
            fontWeight: 600,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
        },
        subtitle1: {
            color: "#bdbdbd",
            fontSize: "1.05rem",
            letterSpacing: "0.12em",
        },
        body1: {
            fontSize: "1.1rem",
            lineHeight: 1.7,
        },
        body2: {
            fontSize: "1rem",
            lineHeight: 1.6,
            color: "#d6d6d6",
        },
        caption: {
            fontSize: "0.8rem",
            letterSpacing: "0.14em",
            textTransform: "uppercase",
        },
        button: {
            textTransform: "uppercase",
            letterSpacing: "0.08em",
        },
    },
    components: {
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: "none",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                },
            },
        },
        MuiCard: {
            defaultProps: {
                elevation: 0,
            },
            styleOverrides: {
                root: {
                    backgroundImage: "none",
                    border: "1px solid rgba(255, 255, 255, 0.12)",
                },
            },
        },
        MuiDivider: {
            styleOverrides: {
                root: {
                    borderColor: "rgba(255, 255, 255, 0.12)",
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    borderRadius: 999,
                },
            },
        },
        MuiCssBaseline: {
            styleOverrides: {
                body: {
                    backgroundColor: "#000000",
                    color: "#ffffff",
                },
            },
        },
    },
});

theme = responsiveFontSizes(theme);

export default theme;
