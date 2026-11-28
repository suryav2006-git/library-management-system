
import { AccessTime, ArrowForward } from "@mui/icons-material";
import { Box, Button, Chip, Typography } from "@mui/material";
import GetStatusChip from "./GetStatusChip";

const CurrentLoanCard = ({ loan }) => {

    const isOverdue = loan.remainingDays < 0;

    const days = isOverdue
        ? loan.overdueDays
        : loan.remainingDays;

    return (
        <Box
            className="group"
            sx={{
                display: "flex",
                flexDirection: {
                    xs: "column",
                    sm: "row"
                },
                alignItems: {
                    xs: "stretch",
                    sm: "center"
                },
                justifyContent: "space-between",
                gap: 2,
                width: "100%",
                p: {
                    xs: 2,
                    sm: 2.5
                },
                bgcolor: "background.paper",
                color: "text.primary",
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 3,
                transition: "all 0.3s ease",
                "&:hover": {
                    borderColor: "primary.main",
                    boxShadow: 3
                }
            }}
        >

            {/* Book Information */}
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    minWidth: 0,
                    flex: 1
                }}
            >

                {/* Book Cover */}
                <Box sx={{ flexShrink: 0 }}>
                    <Box
                        component="img"
                        src={loan.bookCoverImage}
                        alt={loan.bookTitle}
                        sx={{
                            width: {
                                xs: 64,
                                sm: 80
                            },
                            height: {
                                xs: 96,
                                sm: 112
                            },
                            objectFit: "cover",
                            borderRadius: 2,
                            boxShadow: 2,
                            transition: "transform 0.3s ease",
                            ".group:hover &": {
                                transform: "scale(1.05)"
                            }
                        }}
                    />
                </Box>

                {/* Book Details */}
                <Box sx={{ minWidth: 0, flex: 1 }}>

                    <Typography
                        component="h4"
                        sx={{
                            fontSize: {
                                xs: "1rem",
                                sm: "1.125rem"
                            },
                            fontWeight: 700,
                            color: "text.primary",
                            mb: 0.5,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap"
                        }}
                    >
                        {loan.bookTitle}
                    </Typography>

                    <Typography
                        sx={{
                            fontSize: "0.875rem",
                            color: "text.secondary",
                            mb: 1.5,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap"
                        }}
                    >
                        by {loan.bookAuthor}
                    </Typography>

                    {/* Loan Information */}
                    <Box
                        sx={{
                            display: "flex",
                            flexWrap: "wrap",
                            alignItems: "center",
                            gap: 1
                        }}
                    >

                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                                fontSize: {
                                    xs: "0.75rem",
                                    sm: "0.875rem"
                                },
                                color: "text.secondary"
                            }}
                        >
                            <AccessTime sx={{ fontSize: 16 }} />

                            <Typography
                                component="span"
                                sx={{
                                    fontSize: "inherit",
                                    color: "inherit"
                                }}
                            >
                                Due: {new Date(loan.dueDate).toLocaleDateString("en-IN")}
                            </Typography>
                        </Box>

                        <GetStatusChip status={loan.status} />

                        <Chip
                            label={`${days} days ${isOverdue ? "overdue" : "remaining"}`}
                            size="small"
                            color={isOverdue ? "error" : "default"}
                            variant="outlined"
                        />

                    </Box>

                </Box>

            </Box>

            {/* View Button */}
            <Box
                sx={{
                    flexShrink: 0,
                    alignSelf: {
                        xs: "flex-start",
                        sm: "center"
                    }
                }}
            >
                <Button
                    variant="outlined"
                    size="small"
                    endIcon={<ArrowForward />}
                    sx={{
                        textTransform: "none",
                        fontWeight: 600,
                        borderRadius: 2,
                        px: 2,
                        color: "primary.main",
                        borderColor: "primary.main",
                        "&:hover": {
                            bgcolor: "action.hover",
                            borderColor: "primary.dark"
                        }
                    }}
                >
                    View Details
                </Button>
            </Box>

        </Box>
    );
};

export default CurrentLoanCard;
