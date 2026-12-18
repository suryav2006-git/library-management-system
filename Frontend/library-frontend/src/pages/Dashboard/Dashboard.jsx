
import { AutoAwesome } from '@mui/icons-material';
import api from "../../config/api";
import {
  Box,
  LinearProgress,
  Tab,
  Tabs,
  Typography
} from '@mui/material';

import React from 'react';

import CurrentLoans from './CurrentLoans';
import ReadingHistory from './ReadingHistory';
import Recommendation from './Recommendation';
import Reservation from './Reservation';

import { statsConfig } from './StateConfig';
import StatesCard from './StatesCard';

const Dashboard = () => {
  const [activeTab, setActiveTab] = React.useState(0);

  const [myLoans, setMyLoans] = React.useState([]);
  const [loadingLoans, setLoadingLoans] = React.useState(true);

  const [reservations, setReservations] = React.useState([]);
  const [loadingReservations, setLoadingReservations] = React.useState(true);

  const [booksReadThisYear, setBooksReadThisYear] = React.useState(0);
  const [reservationError, setReservationError] = React.useState("");

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  React.useEffect(() => {
      const fetchLoans = async () => {
          try {
              const response = await api.get(
                  "/api/book-loans/my?page=0&size=20"
              );

              const loans = response.data.content || [];

              const currentYear = new Date().getFullYear();

              const returnedBooks = loans.filter(
                  (loan) =>
                      loan.status === "RETURNED" &&
                      loan.returnDate &&
                      new Date(loan.returnDate).getFullYear() === currentYear
              );

              setBooksReadThisYear(returnedBooks.length);

              // Count only currently borrowed books
              const activeLoans = loans.filter(
                  (loan) =>
                      loan.status === "CHECKED_OUT" ||
                      loan.status === "OVERDUE"
              );

              setMyLoans(activeLoans);

          } catch (err) {
              console.error("Failed to fetch dashboard loans:", err);
          } finally {
              setLoadingLoans(false);
          }
      };

      fetchLoans();
  }, []);

  React.useEffect(() => {
      const fetchReservations = async () => {
          try {
              const response = await api.get(
                  "/api/reservations/my?activeOnly=true&page=0&size=20"
              );

              setReservations(response.data.content || []);

          } catch (err) {
              console.error("Failed to fetch dashboard reservations:", err);

              setReservationError(
                  err.response?.data?.message ||
                  "Unable to load your reservations."
              );
          } finally {
              setLoadingReservations(false);
          }
      };

      fetchReservations();
  }, []);

  // Dashboard Statistics
  const stateData = statsConfig({
      myLoans,
      reservations,
      stats: {
          booksReadThisYear,
          readingStreak: 5
      }
  });
  // Reading Goal
  const readingGoal = 30;
  const booksRead = booksReadThisYear;

  const readingPercentage = readingGoal > 0
      ? Math.min((booksRead / readingGoal) * 100, 100)
      : 0;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        bgcolor: "background.default",
        color: "text.primary",
        pb: 4
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: "1600px",
          mx: "auto",
          px: {
            xs: 2,
            sm: 3,
            md: 3
          },
          py: 3
        }}
      >

        {/* PAGE HEADER */}
        <Box sx={{ mb: 4 }}>
          <Typography
            component="h1"
            sx={{
              fontSize: {
                xs: "1.875rem",
                sm: "2.25rem"
              },
              fontWeight: 700,
              mb: 1,
              color: "text.primary"
            }}
          >
            My{" "}
            <Box
              component="span"
              sx={{
                background: "linear-gradient(to right, #4f46e5, #9333ea)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent"
              }}
            >
              Dashboard
            </Box>
          </Typography>

          <Typography
            sx={{
              color: "text.secondary",
              fontSize: {
                xs: "1rem",
                sm: "1.125rem"
              }
            }}
          >
            Track your reading journey and manage your library.
          </Typography>
        </Box>

        {/* STATISTICS CARDS */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              lg: "repeat(4, 1fr)"
            },
            gap: 2.5,
            mb: 4
          }}
        >
          {stateData.map((item) => (
              <StatesCard
                  key={item.id}
                  title={item.title}
                  subtitle={item.subtitle}
                  value={
                      (
                          (item.id === "loans" && loadingLoans) ||
                          (item.id === "reservations" && loadingReservations) ||
                          (item.id === "read" && loadingLoans)
                      )
                          ? "..."
                          : item.value
                  }
                  icon={item.icon}
                  bgColor={item.bgColor}
                  textColor={item.textColor}
              />
          ))}
        </Box>

        {/* READING PROGRESS */}
        <Box
          sx={{
            bgcolor: "background.paper",
            color: "text.primary",
            borderRadius: 4,
            p: {
              xs: 2.5,
              sm: 3
            },
            mb: 4,
            boxShadow: 1,
            border: "1px solid",
            borderColor: "divider"
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 3
            }}
          >
            <Box>
              <Typography
                component="h3"
                sx={{
                  fontSize: "1.25rem",
                  fontWeight: 700,
                  mb: 0.5,
                  color: "text.primary"
                }}
              >
                {new Date().getFullYear()} Reading Goal
              </Typography>

              <Typography
                sx={{
                  color: "text.secondary",
                  fontSize: "0.875rem"
                }}
              >
                {booksRead} of {readingGoal} books read.
              </Typography>
            </Box>

            <Box
              sx={{
                p: 1.5,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #eef2ff, #f3e8ff)"
              }}
            >
              <AutoAwesome
                sx={{
                  fontSize: 30,
                  color: "#4F46E5"
                }}
              />
            </Box>
          </Box>

          <LinearProgress
            variant="determinate"
            value={readingPercentage}
            sx={{
              height: 11,
              borderRadius: 10,
              backgroundColor: "action.hover",

              "& .MuiLinearProgress-bar": {
                borderRadius: 10,
                background: "linear-gradient(90deg, #6366f1 0%, #9333ea 100%)"
              }
            }}
          />

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              mt: 1
            }}
          >
            <Typography
              sx={{
                fontSize: "0.875rem",
                color: "text.secondary"
              }}
            >
              Reading Progress
            </Typography>

            <Typography
              sx={{
                fontSize: "0.875rem",
                fontWeight: 600,
                color: "primary.main"
              }}
            >
              {Math.round(readingPercentage)}%
            </Typography>
          </Box>
        </Box>

        {/* DASHBOARD TABS */}
        <Box
          sx={{
            bgcolor: "background.paper",
            color: "text.primary",
            borderRadius: 4,
            overflow: "hidden",
            boxShadow: 1,
            border: "1px solid",
            borderColor: "divider"
          }}
        >
          <Box
            sx={{
              borderBottom: "1px solid",
              borderColor: "divider",
              px: 1,
              overflowX: "auto"
            }}
          >
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              variant="scrollable"
              scrollButtons="auto"
              allowScrollButtonsMobile
              sx={{
                "& .MuiTab-root": {
                  textTransform: "none",
                  fontSize: "0.9rem",
                  fontWeight: 600,
                  minHeight: 55,
                  minWidth: "auto",
                  px: 2,
                  color: "text.secondary"
                },

                "& .Mui-selected": {
                  color: "primary.main"
                },

                "& .MuiTabs-indicator": {
                  backgroundColor: "primary.main",
                  height: 3,
                  borderRadius: 3
                }
              }}
            >
              <Tab label="Current Loans" />
              <Tab label="Reservations" />
              <Tab label="Reading History" />
              <Tab label="Recommendations" />
            </Tabs>
          </Box>

          {/* TAB CONTENT */}
          <Box sx={{ p: { xs: 1.5, sm: 2 } }}>
            {activeTab === 0 && <CurrentLoans />}
            {activeTab === 1 && (
                <Reservation
                    reservations={reservations}
                    loading={loadingReservations}
                    error={reservationError}
                />
            )}
            {activeTab === 2 && <ReadingHistory />}
            {activeTab === 3 && <Recommendation />}
          </Box>
        </Box>

      </Box>
    </Box>
  );
};

export default Dashboard;
