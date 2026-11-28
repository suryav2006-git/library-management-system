export const getStatusColor = (status) => {
    const colors = {
        PENDING: {
            main: "#d97706",
            light: "#fef3c7",
            dark: "#78350f",
        },
        AVAILABLE: {
            main: "#16a34a",
            light: "#dcfce7",
            dark: "#14532d",
        },
        FULFILLED: {
            main: "#2563eb",
            light: "#dbeafe",
            dark: "#1e3a8a",
        },
        CANCELLED: {
            main: "#dc2626",
            light: "#fee2e2",
            dark: "#7f1d1d",
        },
        EXPIRED: {
            main: "#64748b",
            light: "#e2e8f0",
            dark: "#334155",
        },
    };

    return colors[status] || colors.EXPIRED;
};