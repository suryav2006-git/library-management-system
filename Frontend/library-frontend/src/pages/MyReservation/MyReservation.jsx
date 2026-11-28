import React, { useState } from "react";

import {
    AccessAlarm,
    Book,
    CalendarToday,
} from "@mui/icons-material";

import {
    Box,
    Typography,
    Paper,
    Grid,
    Tabs,
    Tab,
} from "@mui/material";

import { useTheme } from "@mui/material/styles";

import MyReservationCard from "./MyReservationCard";
import { myReservation } from "./reservation";
import { tabs } from "./tabs";

const MyReservation = () => {
    const theme = useTheme();

    const [activeTab, setActiveTab] = useState(0);

    const stats = [
        {
            title: "Total Reservations",
            value: myReservation.length,
            icon: <Book />,
            color: "#7c3aed",
        },
        {
            title: "Active Reservations",
            value: myReservation.filter(
                (reservation) =>
                    reservation.status === "PENDING" ||
                    reservation.status === "AVAILABLE"
            ).length,
            icon: <AccessAlarm />,
            color: "#f59e0b",
        },
        {
            title: "Available Books",
            value: myReservation.filter(
                (reservation) => reservation.status === "AVAILABLE"
            ).length,
            icon: <CalendarToday />,
            color: "#16a34a",
        },
    ];

    const selectedStatus = tabs[activeTab].status;

    const filteredReservations =
        selectedStatus === "ALL"
            ? myReservation
            : myReservation.filter(
                (reservation) => reservation.status === selectedStatus
            );

    return (
        <Box
            sx={{
                p: { xs: 2, md: 3 },
                minHeight: "100vh",
                bgcolor: "background.default",
                color: "text.primary",
            }}
        >
            {/* Header */}
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" fontWeight={700} gutterBottom>
                    My Reservations
                </Typography>

                <Typography color="text.secondary">
                    Track and manage your book reservations.
                </Typography>
            </Box>

            {/* Statistics */}
            <Grid container spacing={2} sx={{ mb: 4 }}>
                {stats.map((stat) => (
                    <Grid item xs={12} sm={6} md={4} key={stat.title}>
                        <Paper
                            elevation={0}
                            sx={{
                                p: 3,
                                borderRadius: 3,
                                bgcolor: "background.paper",
                                border: 1,
                                borderColor: "divider",
                                height: "100%",
                            }}
                        >
                            <Box
                                display="flex"
                                alignItems="center"
                                justifyContent="space-between"
                                gap={2}
                            >
                                <Box>
                                    <Typography
                                        color="text.secondary"
                                        variant="body2"
                                    >
                                        {stat.title}
                                    </Typography>

                                    <Typography
                                        variant="h4"
                                        fontWeight={700}
                                        sx={{ mt: 1 }}
                                    >
                                        {stat.value}
                                    </Typography>
                                </Box>

                                <Box
                                    sx={{
                                        width: 48,
                                        height: 48,
                                        borderRadius: 2,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        bgcolor: `${stat.color}20`,
                                        color: stat.color,
                                    }}
                                >
                                    {stat.icon}
                                </Box>
                            </Box>
                        </Paper>
                    </Grid>
                ))}
            </Grid>

            {/* Reservation Tabs */}
            <Paper
                elevation={0}
                sx={{
                    mb: 3,
                    borderRadius: 3,
                    bgcolor: "background.paper",
                    border: 1,
                    borderColor: "divider",
                }}
            >
                <Tabs
                    value={activeTab}
                    onChange={(event, newValue) => setActiveTab(newValue)}
                    variant="scrollable"
                    scrollButtons="auto"
                    allowScrollButtonsMobile
                    sx={{
                        px: 1,
                        "& .MuiTab-root": {
                            textTransform: "none",
                            fontWeight: 600,
                            minHeight: 60,
                        },
                    }}
                >
                    {tabs.map((tab) => (
                        <Tab
                            key={tab.status}
                            icon={tab.icon}
                            iconPosition="start"
                            label={tab.label}
                        />
                    ))}
                </Tabs>
            </Paper>

            {/* Reservation Cards */}
            {filteredReservations.length > 0 ? (
                <Grid container spacing={3}>
                    {filteredReservations.map((reservation) => (
                        <Grid
                            item
                            xs={12}
                            md={6}
                            lg={4}
                            key={reservation.id}
                        >
                            <MyReservationCard reservation={reservation} />
                        </Grid>
                    ))}
                </Grid>
            ) : (
                <Paper
                    elevation={0}
                    sx={{
                        p: 5,
                        textAlign: "center",
                        borderRadius: 3,
                        bgcolor: "background.paper",
                        border: 1,
                        borderColor: "divider",
                    }}
                >
                    <Typography variant="h6" fontWeight={600}>
                        No Reservations Found
                    </Typography>

                    <Typography color="text.secondary" sx={{ mt: 1 }}>
                        There are no reservations under this category.
                    </Typography>
                </Paper>
            )}
        </Box>
    );
};

export default MyReservation;