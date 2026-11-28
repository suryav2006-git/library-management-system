
import React from "react";
import {
    Box,
    Card,
    Tab,
    Tabs,
    Typography
} from "@mui/material";

import LoanCard from "./LoanCard.jsx";
import { loans } from "./loans.js";
import { tabs } from "./tabs.js";

const MyLoans = () => {
    const [activeTab, setActiveTab] = React.useState(0);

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
            {/* Main Container */}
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

                    <Typography
                        variant="body1"
                        color="text.secondary"
                    >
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
                    <Box
                        sx={{
                            borderBottom: 1,
                            borderColor: "divider"
                        }}
                    >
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

                {/* Loan List */}
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 2
                    }}
                >
                    {loans.map((loan) => (
                        <LoanCard
                            key={loan.id}
                            loan={loan}
                        />
                    ))}
                </Box>

            </Box>
        </Box>
    );
};

export default MyLoans;
