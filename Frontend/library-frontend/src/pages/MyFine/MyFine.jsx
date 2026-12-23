
import { useEffect, useState } from "react";

import {
    Alert,
    Avatar,
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    Grid,
    InputAdornment,
    MenuItem,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography
} from "@mui/material";

import {
    AccountBalanceWallet,
    CheckCircle,
    CurrencyRupee,
    MenuBook,
    PendingActions,
    ReceiptLong,
    Search,
    Visibility
} from "@mui/icons-material";

import { useAppTheme } from "../../theme/ThemeContext";
import api from "../../config/api";

import "./MyFine.css";

const formatDate = (date) => {
    if (!date) return "Not Available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Not Available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};

const formatAmount = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
};

const MyFine = () => {
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");
    const [selectedFine, setSelectedFine] = useState(null);

    const [fines, setFines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const { mode } = useAppTheme();
    const isDark = mode === "dark";

    // Fetch current user's fines
    useEffect(() => {
        const fetchFines = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/api/fines/my");

                setFines(Array.isArray(response.data) ? response.data : []);
            } catch (err) {
                console.error("Failed to fetch fines:", err);

                setError(
                    err.response?.data?.message ||
                    err.response?.data?.error ||
                    "Unable to load your fines. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchFines();
    }, []);

    // Calculate Statistics
    const totalFines = fines.reduce(
        (total, fine) => total + Number(fine.amount || 0),
        0
    );

    const pendingFines = fines.reduce(
        (total, fine) => total + Number(fine.amountOutStanding || 0),
        0
    );

    const paidFines = fines.reduce(
        (total, fine) => total + Number(fine.amountPaid || 0),
        0
    );

    const pendingCount = fines.filter(
        fine =>
            fine.status === "PENDING" ||
            fine.status === "PARTIALLY_PAID"
    ).length;

    // Search and Filter
    const filteredFines = fines.filter(fine => {
        const searchValue = search.toLowerCase();

        const matchesSearch = [
            String(fine.id ?? ""),
            fine.bookTitle ?? "",
            fine.type ?? "",
            fine.reason ?? ""
        ].some(value =>
            String(value).toLowerCase().includes(searchValue)
        );

        const matchesFilter =
            filter === "All" || fine.status === filter;

        return matchesSearch && matchesFilter;
    });

    // Summary Cards
    const statistics = [
        {
            title: "Total Fines",
            value: formatAmount(totalFines),
            icon: <ReceiptLong />,
            color: "#6366f1",
            background: isDark ? "#312e81" : "#eef2ff"
        },
        {
            title: "Outstanding Fines",
            value: formatAmount(pendingFines),
            icon: <PendingActions />,
            color: "#f59e0b",
            background: isDark ? "#422006" : "#fef3c7"
        },
        {
            title: "Paid Fines",
            value: formatAmount(paidFines),
            icon: <CheckCircle />,
            color: "#10b981",
            background: isDark ? "#064e3b" : "#d1fae5"
        },
        {
            title: "Pending Payments",
            value: pendingCount,
            icon: <CurrencyRupee />,
            color: "#a855f7",
            background: isDark ? "#3b0764" : "#f3e8ff"
        }
    ];

    // Status Color
    const getStatusColor = (status) => {
        switch (status) {
            case "PAID":
                return "success";
            case "WAIVED":
                return "info";
            case "PARTIALLY_PAID":
                return "warning";
            case "PENDING":
            default:
                return "error";
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case "PARTIALLY_PAID":
                return "Partially Paid";
            case "PENDING":
                return "Pending";
            case "PAID":
                return "Paid";
            case "WAIVED":
                return "Waived";
            default:
                return status || "Unknown";
        }
    };

    // View Fine Details
    const handleViewDetails = (fine) => {
        setSelectedFine(fine);
    };

    // Theme CSS Variables
    const myFineStyles = {
        "--myfine-page-bg": isDark
            ? "#0f172a"
            : "linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)",

        "--myfine-paper": isDark ? "#1e293b" : "#ffffff",
        "--myfine-text": isDark ? "#f1f5f9" : "#1e293b",
        "--myfine-secondary": isDark ? "#94a3b8" : "#64748b",
        "--myfine-border": isDark ? "#334155" : "#e2e8f0",

        "--myfine-table-header": isDark ? "#0f172a" : "#f8fafc",
        "--myfine-row-hover": isDark
            ? "rgba(148, 163, 184, 0.08)"
            : "rgba(99, 102, 241, 0.04)",

        "--myfine-icon-bg": isDark ? "#312e81" : "#eef2ff"
    };

    return (
        <Box
            className="myfine-page"
            style={myFineStyles}
        >
            {/* PAGE HEADER */}
            <Box className="myfine-header">
                <Box>
                    <Typography variant="h4" fontWeight={700}>
                        My Fines
                    </Typography>

                    <Typography color="text.secondary">
                        Track and manage your library fines and payments.
                    </Typography>
                </Box>

                <Avatar className="myfine-header-icon">
                    <AccountBalanceWallet />
                </Avatar>
            </Box>

            {/* SUMMARY CARDS */}
            <Grid container spacing={2}>
                {statistics.map((item, index) => (
                    <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
                        <Paper className="myfine-stat-card">
                            <Box
                                className="myfine-stat-icon"
                                sx={{
                                    color: item.color,
                                    backgroundColor: item.background
                                }}
                            >
                                {item.icon}
                            </Box>

                            <Box>
                                <Typography className="myfine-stat-value">
                                    {item.value}
                                </Typography>

                                <Typography className="myfine-stat-title">
                                    {item.title}
                                </Typography>
                            </Box>
                        </Paper>
                    </Grid>
                ))}
            </Grid>

            {/* FINE INFORMATION */}
            <Paper className="myfine-content">
                <Box className="myfine-content-header">
                    <Box>
                        <Typography variant="h6" fontWeight={700}>
                            Fine History
                        </Typography>

                        <Typography
                            variant="body2"
                            color="text.secondary"
                        >
                            View all your library fine transactions.
                        </Typography>
                    </Box>

                    <Chip
                        label={`${filteredFines.length} Records`}
                        color="primary"
                        variant="outlined"
                    />
                </Box>

                <Divider sx={{ my: 2 }} />

                {/* SEARCH AND FILTER */}
                <Box className="myfine-toolbar">
                    <TextField
                        placeholder="Search by book name or fine ID..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        size="small"
                        className="myfine-search"
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Search />
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />

                    <TextField
                        select
                        label="Payment Status"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        size="small"
                        sx={{ minWidth: 160 }}
                    >
                        <MenuItem value="All">All Fines</MenuItem>
                        <MenuItem value="PENDING">Pending</MenuItem>
                        <MenuItem value="PARTIALLY_PAID">
                            Partially Paid
                        </MenuItem>
                        <MenuItem value="PAID">Paid</MenuItem>
                        <MenuItem value="WAIVED">Waived</MenuItem>
                    </TextField>
                </Box>

                {/* ERROR */}
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                {/* FINE TABLE */}
                <TableContainer className="myfine-table-container">
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Fine ID</TableCell>
                                <TableCell>Book Details</TableCell>
                                <TableCell>Fine Type</TableCell>
                                <TableCell>Created Date</TableCell>
                                <TableCell>Amount</TableCell>
                                <TableCell>Outstanding</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Action</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={8} align="center">
                                        <Box sx={{ py: 5 }}>
                                            <CircularProgress size={32} />

                                            <Typography
                                                sx={{ mt: 2 }}
                                                color="text.secondary"
                                            >
                                                Loading your fines...
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                <>
                                    {filteredFines.map((fine) => (
                                        <TableRow key={fine.id} hover>
                                            <TableCell>
                                                <Typography
                                                    fontWeight={600}
                                                    color="primary"
                                                >
                                                    #{fine.id}
                                                </Typography>
                                            </TableCell>

                                            <TableCell>
                                                <Box className="myfine-book-details">
                                                    <Avatar className="myfine-book-icon">
                                                        <MenuBook />
                                                    </Avatar>

                                                    <Box>
                                                        <Typography fontWeight={600}>
                                                            {fine.bookTitle || "Unknown Book"}
                                                        </Typography>

                                                        <Typography
                                                            variant="caption"
                                                            color="text.secondary"
                                                        >
                                                            {fine.bookIsbn
                                                                ? `ISBN: ${fine.bookIsbn}`
                                                                : `Loan ID: ${fine.bookLoanId ?? "N/A"}`}
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                            </TableCell>

                                            <TableCell>
                                                {fine.type || "N/A"}
                                            </TableCell>

                                            <TableCell>
                                                {formatDate(fine.createdAt)}
                                            </TableCell>

                                            <TableCell>
                                                <Typography fontWeight={700}>
                                                    {formatAmount(fine.amount)}
                                                </Typography>
                                            </TableCell>

                                            <TableCell>
                                                <Typography fontWeight={600}>
                                                    {formatAmount(fine.amountOutStanding)}
                                                </Typography>
                                            </TableCell>

                                            <TableCell>
                                                <Chip
                                                    label={getStatusLabel(fine.status)}
                                                    color={getStatusColor(fine.status)}
                                                    size="small"
                                                />
                                            </TableCell>

                                            <TableCell>
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    startIcon={<Visibility />}
                                                    onClick={() => handleViewDetails(fine)}
                                                >
                                                    View
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}

                                    {filteredFines.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={8} align="center">
                                                <Box sx={{ py: 5 }}>
                                                    <ReceiptLong
                                                        sx={{
                                                            fontSize: 45,
                                                            color: "text.secondary"
                                                        }}
                                                    />

                                                    <Typography fontWeight={600}>
                                                        No fines found
                                                    </Typography>

                                                    <Typography
                                                        variant="body2"
                                                        color="text.secondary"
                                                    >
                                                        {fines.length === 0
                                                            ? "You currently have no library fines."
                                                            : "Try changing your search or filter."}
                                                    </Typography>
                                                </Box>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {/* FINE DETAILS DIALOG */}
            <Dialog
                open={Boolean(selectedFine)}
                onClose={() => setSelectedFine(null)}
                fullWidth
                maxWidth="sm"
            >
                {selectedFine && (
                    <>
                        <DialogTitle>
                            Fine Details
                        </DialogTitle>

                        <DialogContent>
                            <Box className="fine-dialog-header">
                                <Avatar className="fine-dialog-icon">
                                    <ReceiptLong />
                                </Avatar>

                                <Box>
                                    <Typography fontWeight={700}>
                                        {selectedFine.bookTitle || "Unknown Book"}
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        Fine ID: #{selectedFine.id}
                                    </Typography>
                                </Box>
                            </Box>

                            <Divider sx={{ my: 2 }} />

                            {[
                                ["Fine Type", selectedFine.type],
                                ["Reason", selectedFine.reason || "Not Provided"],
                                ["Fine Amount", formatAmount(selectedFine.amount)],
                                ["Amount Paid", formatAmount(selectedFine.amountPaid)],
                                [
                                    "Outstanding Amount",
                                    formatAmount(selectedFine.amountOutStanding)
                                ],
                                ["Payment Status", getStatusLabel(selectedFine.status)],
                                ["Created Date", formatDate(selectedFine.createdAt)],
                                ["Paid Date", formatDate(selectedFine.paidAt)],
                                ["Transaction ID", selectedFine.transactionId || "Not Available"],
                                ["Notes", selectedFine.notes || "No Notes"]
                            ].map(([label, value]) => (
                                <Box className="fine-detail-row" key={label}>
                                    <Typography color="text.secondary">
                                        {label}
                                    </Typography>

                                    <Typography
                                        fontWeight={600}
                                        sx={{
                                            textAlign: "right",
                                            overflowWrap: "anywhere",
                                            maxWidth: "60%"
                                        }}
                                    >
                                        {value ?? "Not Available"}
                                    </Typography>
                                </Box>
                            ))}
                        </DialogContent>

                        <DialogActions sx={{ p: 2 }}>
                            <Button onClick={() => setSelectedFine(null)}>
                                Close
                            </Button>
                        </DialogActions>
                    </>
                )}
            </Dialog>
        </Box>
    );
};

export default MyFine;
