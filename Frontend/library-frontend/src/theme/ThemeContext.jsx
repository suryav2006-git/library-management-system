
import { createContext, useContext, useMemo, useState } from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

const ThemeModeContext = createContext();

export const AppThemeProvider = ({ children }) => {
    const [mode, setMode] = useState(() => {
        return localStorage.getItem("libraryhub-theme") || "light";
    });

    const toggleTheme = () => {
        setMode((prevMode) => {
            const newMode = prevMode === "light" ? "dark" : "light";

            localStorage.setItem("libraryhub-theme", newMode);

            return newMode;
        });
    };

    const theme = useMemo(
        () =>
            createTheme({
                palette: {
                    mode,
                    primary: {
                        main: "#7c3aed",
                    },
                    background: {
                        default: mode === "light" ? "#f8fafc" : "#0f172a",
                        paper: mode === "light" ? "#ffffff" : "#1e293b",
                    },
                },
            }),
        [mode]
    );

    return (
        <ThemeModeContext.Provider value={{ mode, toggleTheme }}>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                {children}
            </ThemeProvider>
        </ThemeModeContext.Provider>
    );
};

export const useAppTheme = () => useContext(ThemeModeContext);
