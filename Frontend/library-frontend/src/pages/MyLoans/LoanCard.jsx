
import {
    AssignmentReturn,
    CalendarToday,
    MenuBook,
    Numbers,
    Person
} from "@mui/icons-material";

import {
    Box,
    Button,
    Card,
    CardContent,
    Divider,
    Typography
} from "@mui/material";

const LoanCard = ({ loan }) => {
    return (
        <Card
            sx={{
                bgcolor: "background.paper",
                color: "text.primary",
                border: 1,
                borderColor: "divider",
                borderRadius: 3,
                boxShadow: 1,
                transition: "all 0.3s ease",
                "&:hover": {
                    boxShadow: 4,
                    transform: "translateY(-3px)"
                }
            }}
        >
            <CardContent sx={{ p: 3 }}>

                <Box
                    sx={{
                        display: "flex",
                        gap: 3,
                        flexDirection: {
                            xs: "column",
                            md: "row"
                        }
                    }}
                >

                    {/* Book Cover */}
                    <Box
                        sx={{
                            width: 80,
                            height: 120,
                            borderRadius: 2,
                            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                            cursor: "pointer",
                            transition: "transform 0.3s",
                            "&:hover": {
                                transform: "scale(1.05)"
                            }
                        }}
                    >
                        <MenuBook
                            sx={{
                                fontSize: 40,
                                color: "white",
                                opacity: 0.9
                            }}
                        />
                    </Box>

                    {/* Book Details */}
                    <Box sx={{ flex: 1, minWidth: 0 }}>

                        <Typography
                            variant="h6"
                            fontWeight={700}
                            sx={{ mb: 1 }}
                        >
                            {loan.bookTitle}
                        </Typography>

                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                                mb: 1
                            }}
                        >
                            <Person
                                sx={{
                                    fontSize: 16,
                                    color: "text.secondary"
                                }}
                            />

                            <Typography
                                variant="body2"
                                color="text.secondary"
                            >
                                {loan.bookAuthor}
                            </Typography>
                        </Box>

                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1
                            }}
                        >
                            <Numbers
                                sx={{
                                    fontSize: 16,
                                    color: "text.secondary"
                                }}
                            />

                            <Typography
                                variant="caption"
                                color="text.secondary"
                            >
                                ISBN: {loan.bookIsbn}
                            </Typography>
                        </Box>

                    </Box>

                    <Divider
                        orientation="vertical"
                        flexItem
                        sx={{
                            display: {
                                xs: "none",
                                md: "block"
                            }
                        }}
                    />

                    {/* Loan Details */}
                    <Box sx={{ flex: 1, minWidth: 0 }}>

                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                                gap: 2,
                                mb: 2
                            }}
                        >

                            {/* Checkout Date */}
                            <Box>
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{
                                        display: "block",
                                        mb: 0.5
                                    }}
                                >
                                    Checkout Date
                                </Typography>

                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 0.5
                                    }}
                                >
                                    <CalendarToday
                                        sx={{
                                            fontSize: 14,
                                            color: "primary.main"
                                        }}
                                    />

                                    <Typography
                                        variant="body2"
                                        fontWeight={600}
                                    >
                                        {loan.checkoutDate}
                                    </Typography>
                                </Box>
                            </Box>

                            {/* Due Date */}
                            <Box>
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{
                                        display: "block",
                                        mb: 0.5
                                    }}
                                >
                                    Due Date
                                </Typography>

                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 0.5
                                    }}
                                >
                                    <CalendarToday
                                        sx={{
                                            fontSize: 14,
                                            color: "primary.main"
                                        }}
                                    />

                                    <Typography
                                        variant="body2"
                                        fontWeight={600}
                                    >
                                        {loan.dueDate}
                                    </Typography>
                                </Box>
                            </Box>

                            {/* Return Date */}
                            {loan.returnDate && (
                                <Box>
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{
                                            display: "block",
                                            mb: 0.5
                                        }}
                                    >
                                        Return Date
                                    </Typography>

                                    <Box
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 0.5
                                        }}
                                    >
                                        <AssignmentReturn
                                            sx={{
                                                fontSize: 14,
                                                color: "success.main"
                                            }}
                                        />

                                        <Typography
                                            variant="body2"
                                            fontWeight={600}
                                        >
                                            {loan.returnDate}
                                        </Typography>
                                    </Box>
                                </Box>
                            )}

                        </Box>
                    </Box>

                </Box>

                {/* Note Section */}
                {loan.notes && (
                    <Box
                        sx={{
                            mt: 3,
                            p: 2,
                            borderRadius: 2,
                            bgcolor: "action.hover",
                            border: 1,
                            borderColor: "divider"
                        }}
                    >
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ fontStyle: "italic" }}
                        >
                            <strong>Note:</strong> {loan.notes}
                        </Typography>
                    </Box>
                )}

                <Divider sx={{ my: 2 }} />

                {/* Action Buttons */}
                <Box
                    sx={{
                        display: "flex",
                        gap: 1.5,
                        flexWrap: "wrap",
                        justifyContent: "flex-end"
                    }}
                >
                    <Button
                        variant="outlined"
                        sx={{
                            borderColor: "primary.main",
                            color: "primary.main",
                            textTransform: "none",
                            fontWeight: 600,
                            "&:hover": {
                                borderColor: "primary.dark",
                                bgcolor: "action.hover"
                            }
                        }}
                    >
                        View Book Details
                    </Button>

                    {loan.status === "CHECKED_OUT" && !loan.returnDate && (
                        <Button
                            variant="outlined"
                            color="success"
                            sx={{
                                textTransform: "none",
                                fontWeight: 600,
                                transition: "all 0.3s",
                                "&:hover": {
                                    transform: "translateY(-2px)"
                                }
                            }}
                        >
                            Return Book
                        </Button>
                    )}

                </Box>

            </CardContent>
        </Card>
    );
};

export default LoanCard;
