
import {
    Alert,
    Box,
    Card,
    CircularProgress,
    Tab,
    Tabs,
    Typography
} from "@mui/material";
import React from "react";

import api from "../../config/api";
import LoanCard from "./LoanCard.jsx";
import { tabs } from "./tabs.js";

const MyLoans = () => {
    const [activeTab, setActiveTab] = React.useState(0);
    const [loans, setLoans] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState("");
    const [actionError, setActionError] = React.useState("");
    const [returningLoanId, setReturningLoanId] = React.useState(null);
    const [renewingLoanId, setRenewingLoanId] = React.useState(null);

    // Fetch loans from backend
    const fetchLoans = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                "/api/book-loans/my?page=0&size=20"
            );

            setLoans(response.data.content || []);
        } catch (err) {
            console.error("Error fetching loans:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load your borrowed books."
            );
        } finally {
            setLoading(false);
        }
    };

    React.useEffect(() => {
        fetchLoans();
    }, []);

    // Return a borrowed book
    const handleReturnBook = async (bookLoanId) => {
        try {
            setActionError("");
            setReturningLoanId(bookLoanId);

            await api.post("/api/book-loans/checkin", {
                bookLoanId,
                condition: "RETURNED",
                notes: "Book returned successfully"
            });

            await fetchLoans();

        } catch (err) {
            console.error("Failed to return book:", err);

            setActionError(
                err.response?.data?.message ||
                "Failed to return book. Please try again."
            );
        } finally {
            setReturningLoanId(null);
        }
    };

    // Renew a borrowed book
    const handleRenewBook = async (bookLoanId) => {
        try {
            setActionError("");
            setRenewingLoanId(bookLoanId);

            await api.post("/api/book-loans/renew", {
                bookLoanId,
                extensionDays: 14,
                notes: "Book renewed by user"
            });

            await fetchLoans();

        } catch (err) {
            console.error("Failed to renew book:", err);

            setActionError(
                err.response?.data?.message ||
                "Failed to renew book. Please try again."
            );
        } finally {
            setRenewingLoanId(null);
        }
    };

    // Filter loans according to selected tab
    const selectedStatus = tabs[activeTab]?.value;

    const filteredLoans = selectedStatus
        ? loans.filter((loan) => loan.status === selectedStatus)
        : loans;

    return (
        <Box
            sx={{
                minHeight: "100vh",
                bgcolor: "background.default",
                color: "text.primary",
                py: 4,
                px: { xs: 2, sm: 3, lg: 4 }
            }}
        >
            <Box sx={{ maxWidth: "1400px", mx: "auto" }}>

                {/* Header */}
                <Box sx={{ mb: 4 }}>
                    <Typography
                        variant="h4"
                        fontWeight={700}
                        sx={{
                            mb: 1,
                            background: "linear-gradient(135deg, #6366f1, #9333ea)",
                            backgroundClip: "text",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent"
                        }}
                    >
                        My Borrowed Books
                    </Typography>

                    <Typography variant="body1" color="text.secondary">
                        Manage Your Book Loans, Track Due Dates, And Renew Books
                    </Typography>
                </Box>

                {/* Tabs */}
                <Card
                    sx={{
                        mb: 3,
                        bgcolor: "background.paper",
                        color: "text.primary",
                        border: 1,
                        borderColor: "divider",
                        borderRadius: 2,
                        boxShadow: 1
                    }}
                >
                    <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
                        <Tabs
                            value={activeTab}
                            onChange={(e, newValue) => setActiveTab(newValue)}
                            variant="scrollable"
                            scrollButtons="auto"
                            allowScrollButtonsMobile
                            aria-label="loan tabs"
                            sx={{
                                "& .MuiTab-root": {
                                    color: "text.secondary",
                                    fontWeight: 600,
                                    textTransform: "none",
                                    minHeight: 55
                                },
                                "& .Mui-selected": {
                                    color: "primary.main"
                                },
                                "& .MuiTabs-indicator": {
                                    backgroundColor: "primary.main"
                                }
                            }}
                        >
                            {tabs.map((tab) => (
                                <Tab
                                    key={tab.label}
                                    label={tab.label}
                                />
                            ))}
                        </Tabs>
                    </Box>
                </Card>

                {/* Action Error */}
                {actionError && (
                    <Alert
                        severity="error"
                        sx={{ mb: 2 }}
                        onClose={() => setActionError("")}
                    >
                        {actionError}
                    </Alert>
                )}

                {/* Fetch Error */}
                {!loading && error && (
                    <Alert severity="error">
                        {error}
                    </Alert>
                )}

                {/* Loading */}
                {loading && (
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            py: 6
                        }}
                    >
                        <CircularProgress />
                    </Box>
                )}

                {/* Loan List */}
                {!loading && !error && (
                    <Box
                        sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 2
                        }}
                    >
                        {filteredLoans.length > 0 ? (
                            filteredLoans.map((loan) => (
                                <LoanCard
                                    key={loan.Id ?? loan.id}
                                    loan={loan}
                                    onReturn={handleReturnBook}
                                    onRenew={handleRenewBook}
                                    isReturning={
                                        returningLoanId === (loan.Id ?? loan.id)
                                    }
                                    isRenewing={
                                        renewingLoanId === (loan.Id ?? loan.id)
                                    }
                                />
                            ))
                        ) : (
                            <Card
                                sx={{
                                    p: 4,
                                    textAlign: "center",
                                    bgcolor: "background.paper",
                                    border: 1,
                                    borderColor: "divider"
                                }}
                            >
                                <Typography variant="h6" fontWeight={600}>
                                    No Books Found
                                </Typography>

                                <Typography
                                    color="text.secondary"
                                    sx={{ mt: 1 }}
                                >
                                    You don't have any books in this category.
                                </Typography>
                            </Card>
                        )}
                    </Box>
                )}

            </Box>
        </Box>
    );
};

export default MyLoans;
