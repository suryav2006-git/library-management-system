
import { useState } from "react";

import {
    AccessTime,
    ArrowForward,
    Close as CloseIcon
} from "@mui/icons-material";

import {
    Box,
    Button,
    Chip,
    Typography,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    IconButton,
    Divider
} from "@mui/material";

import GetStatusChip from "./GetStatusChip";

const CurrentLoanCard = ({ loan }) => {

    const [openDetails, setOpenDetails] = useState(false);

    const isOverdue = loan.remainingDays < 0;

    const days = isOverdue
        ? loan.overdueDays
        : loan.remainingDays;

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <>
            {/* CURRENT LOAN CARD */}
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
                {/* BOOK INFORMATION */}
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                        minWidth: 0,
                        flex: 1
                    }}
                >
                    {/* BOOK COVER */}
                    <Box sx={{ flexShrink: 0 }}>
                        {loan.bookCoverImage ? (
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
                        ) : (
                            <Box
                                sx={{
                                    width: 64,
                                    height: 96,
                                    bgcolor: "action.hover",
                                    borderRadius: 2,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center"
                                }}
                            >
                                No Cover
                            </Box>
                        )}
                    </Box>

                    {/* BOOK DETAILS */}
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
                            by {loan.bookAuthor || "Unknown Author"}
                        </Typography>

                        {/* LOAN INFORMATION */}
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
                                    color: "text.secondary"
                                }}
                            >
                                <AccessTime sx={{ fontSize: 16 }} />

                                <Typography
                                    component="span"
                                    sx={{
                                        fontSize: {
                                            xs: "0.75rem",
                                            sm: "0.875rem"
                                        },
                                        color: "inherit"
                                    }}
                                >
                                    Due: {formatDate(loan.dueDate)}
                                </Typography>
                            </Box>

                            <GetStatusChip status={loan.status} />

                            <Chip
                                label={`${days ?? 0} days ${isOverdue ? "overdue" : "remaining"}`}
                                size="small"
                                color={isOverdue ? "error" : "default"}
                                variant="outlined"
                            />
                        </Box>
                    </Box>
                </Box>

                {/* VIEW DETAILS BUTTON */}
                <Box
                    sx={{
                        flexShrink: 0,
                        width: {
                            xs: "100%",
                            sm: "auto"
                        }
                    }}
                >
                    <Button
                        variant="outlined"
                        size="small"
                        endIcon={<ArrowForward />}
                        fullWidth
                        onClick={() => setOpenDetails(true)}
                        sx={{
                            textTransform: "none",
                            fontWeight: 600,
                            borderRadius: 2,
                            px: 2,
                            py: 1,
                            minHeight: 40,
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

            {/* RESPONSIVE LOAN DETAILS DIALOG */}
            <Dialog
                open={openDetails}
                onClose={() => setOpenDetails(false)}
                fullWidth
                maxWidth="sm"
                scroll="paper"
                slotProps={{
                    paper: {
                        sx: {
                            borderRadius: {
                                xs: 2,
                                sm: 3
                            },
                            m: {
                                xs: 2,
                                sm: 3
                            },
                            width: "100%",
                            maxHeight: {
                                xs: "calc(100% - 32px)",
                                sm: "90vh"
                            },
                            bgcolor: "background.paper",
                            color: "text.primary"
                        }
                    }
                }}
            >
                {/* DIALOG HEADER */}
                <DialogTitle
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        fontWeight: 700,
                        fontSize: "1.2rem"
                    }}
                >
                    Loan Details

                    <IconButton
                        onClick={() => setOpenDetails(false)}
                        aria-label="Close loan details"
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <Divider />

                {/* DIALOG CONTENT */}
                <DialogContent sx={{ py: 3 }}>
                    {/* BOOK INFORMATION */}
                    <Box
                        sx={{
                            display: "flex",
                            gap: 2,
                            mb: 3,
                            alignItems: "flex-start"
                        }}
                    >
                        {loan.bookCoverImage && (
                            <Box
                                component="img"
                                src={loan.bookCoverImage}
                                alt={loan.bookTitle}
                                sx={{
                                    width: {
                                        xs: 75,
                                        sm: 95
                                    },
                                    height: {
                                        xs: 110,
                                        sm: 135
                                    },
                                    objectFit: "cover",
                                    borderRadius: 2,
                                    boxShadow: 2,
                                    flexShrink: 0
                                }}
                            />
                        )}

                        <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Typography
                                variant="h6"
                                sx={{
                                    fontWeight: 700,
                                    overflowWrap: "anywhere",
                                    mb: 0.5
                                }}
                            >
                                {loan.bookTitle}
                            </Typography>

                            <Typography
                                color="text.secondary"
                                sx={{ mb: 1.5 }}
                            >
                                by {loan.bookAuthor || "Unknown Author"}
                            </Typography>

                            <GetStatusChip status={loan.status} />
                        </Box>
                    </Box>

                    <Divider sx={{ mb: 2.5 }} />

                    {/* LOAN DETAILS GRID */}
                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                            gap: 2.5
                        }}
                    >
                        <Box>
                            <Typography variant="caption" color="text.secondary">
                                Checkout Date
                            </Typography>
                            <Typography fontWeight={600}>
                                {formatDate(loan.checkoutDate)}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography variant="caption" color="text.secondary">
                                Due Date
                            </Typography>
                            <Typography fontWeight={600}>
                                {formatDate(loan.dueDate)}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography variant="caption" color="text.secondary">
                                Return Date
                            </Typography>
                            <Typography fontWeight={600}>
                                {formatDate(loan.returnDate)}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography variant="caption" color="text.secondary">
                                Remaining Days
                            </Typography>
                            <Typography
                                fontWeight={600}
                                color={isOverdue ? "error.main" : "success.main"}
                            >
                                {isOverdue
                                    ? `${loan.overdueDays ?? 0} days overdue`
                                    : `${loan.remainingDays ?? 0} days`}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography variant="caption" color="text.secondary">
                                Renewal Count
                            </Typography>
                            <Typography fontWeight={600}>
                                {loan.renewalCount ?? 0} / {loan.maxRenewals ?? 0}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography variant="caption" color="text.secondary">
                                Fine Amount
                            </Typography>
                            <Typography fontWeight={600}>
                                ₹{loan.fineAmount ?? 0}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography variant="caption" color="text.secondary">
                                Fine Status
                            </Typography>
                            <Typography
                                fontWeight={600}
                                color={loan.finePaid ? "success.main" : "text.primary"}
                            >
                                {loan.finePaid ? "Paid" : "Unpaid"}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography variant="caption" color="text.secondary">
                                Loan ID
                            </Typography>
                            <Typography fontWeight={600}>
                                {loan.Id ?? loan.id ?? "N/A"}
                            </Typography>
                        </Box>
                    </Box>

                    {/* NOTES */}
                    {loan.notes && (
                        <>
                            <Divider sx={{ my: 2.5 }} />

                            <Typography
                                variant="caption"
                                color="text.secondary"
                            >
                                Notes
                            </Typography>

                            <Typography sx={{ mt: 0.5, overflowWrap: "anywhere" }}>
                                {loan.notes}
                            </Typography>
                        </>
                    )}
                </DialogContent>

                {/* DIALOG ACTIONS */}
                <DialogActions sx={{ p: 2 }}>
                    <Button
                        fullWidth
                        variant="contained"
                        onClick={() => setOpenDetails(false)}
                        sx={{
                            borderRadius: 2,
                            textTransform: "none",
                            fontWeight: 600,
                            py: 1
                        }}
                    >
                        Close
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default CurrentLoanCard;
