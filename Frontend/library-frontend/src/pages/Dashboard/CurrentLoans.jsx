
import { Box, Typography, Chip } from "@mui/material";
import CurrentLoanCard from "./CurrentLoanCard";

const loans = [
    {
        id: 1,
        bookTitle: "Lord of the Mysteries",
        bookCoverImage: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTntwC5dKySyWoWPfOQ3sI7T-hw3Bjo6-sxnChFemSm8w&s=10",
        bookAuthor: "Cuttlefish That Loves Diving",
        dueDate: "2026-11-29",
        status: "ACTIVE",
        remainingDays: 5,
        overdueDays: 0
    },
    {
        id: 2,
        bookTitle: "Omniscient Reader's Viewpoint",
        bookCoverImage: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRxDpnpOeT7hxK4cieOpVGOrPXGwk0VDVQwG3Evjkhf8g&s=10",
        bookAuthor: "Sing Shong",
        dueDate: "2026-11-26",
        status: "ACTIVE",
        remainingDays: 2,
        overdueDays: 0
    },
    {
        id: 3,
        bookTitle: "The Wings of Fire",
        bookCoverImage: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQy4EIfcEUCN4jB16KdWG7DWAuopDBKzYGzDLkTKbfUdaqkXYrdERmJlyzg&s=10",
        bookAuthor: "A.P.J. Abdul Kalam",
        dueDate: "2026-11-20",
        status: "OVERDUE",
        remainingDays: -4,
        overdueDays: 4
    },
    {
        id: 4,
        bookTitle: "I'm Not a Regressor",
        bookCoverImage: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSQXEcJk7j438DTX-6poKgkd4-X2YGhOHZ80239cqeMXQ&s=10",
        bookAuthor: "Ryu Seong",
        dueDate: "2026-12-02",
        status: "ACTIVE",
        remainingDays: 8,
        overdueDays: 0
    }
];

const CurrentLoans = () => {
    return (
        <Box sx={{ width: "100%" }}>

            {/* Section Header */}
            <Box
                sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 2,
                    mb: 3
                }}
            >
                <Box>
                    <Typography
                        variant="h5"
                        sx={{
                            fontWeight: 700,
                            color: "text.primary",
                            fontSize: {
                                xs: "1.25rem",
                                sm: "1.5rem"
                            }
                        }}
                    >
                        Books You're Currently Reading
                    </Typography>

                    <Typography
                        sx={{
                            color: "text.secondary",
                            fontSize: "0.875rem",
                            mt: 0.5
                        }}
                    >
                        Keep track of your borrowed books and due dates.
                    </Typography>
                </Box>

                <Chip
                    label={`${loans.length} Books`}
                    sx={{
                        fontWeight: 600,
                        color: "primary.main",
                        bgcolor: "action.selected",
                        borderRadius: 5
                    }}
                />
            </Box>

            {/* Book Cards */}
            <Box
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 1.5
                }}
            >
                {loans.map((loan) => (
                    <CurrentLoanCard
                        loan={loan}
                        key={loan.id}
                    />
                ))}
            </Box>

        </Box>
    );
};

export default CurrentLoans;
