
import { useEffect, useState } from "react";

import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Divider,
    Paper,
    Typography
} from "@mui/material";

import {
    CalendarMonth,
    CheckCircle,
    CurrencyRupee,
    History,
    WorkspacePremium
} from "@mui/icons-material";

import { useTheme } from "@mui/material/styles";

import api from "../../config/api";
import "./Subscription.css";

const Subscription = () => {
    const theme = useTheme();

    const [plans, setPlans] = useState([]);
    const [subscription, setSubscription] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [subscriptionError, setSubscriptionError] = useState("");

    const [initiatingPlanId, setInitiatingPlanId] = useState(null);
    const [paymentError, setPaymentError] = useState("");

    useEffect(() => {
        const fetchSubscriptionData = async () => {
            try {
                setLoading(true);
                setError("");
                setSubscriptionError("");

                // Fetch actual subscription plans
                const plansResponse = await api.get("/api/subscription-plans");

                console.log("Subscription Plans API Response:", plansResponse.data);

                const activePlans = Array.isArray(plansResponse.data)
                    ? plansResponse.data
                        .filter((plan) => plan.isActive !== false)
                        .sort(
                            (a, b) =>
                                (a.displayOrder ?? 0) -
                                (b.displayOrder ?? 0)
                        )
                    : [];

                setPlans(activePlans);

                // Fetch the logged-in user's active subscription
                try {
                    const subscriptionResponse = await api.get(
                        "/api/subscriptions/user/active"
                    );

                    setSubscription(subscriptionResponse.data);
                } catch (subscriptionErr) {
                    const message =
                        subscriptionErr.response?.data?.message ||
                        subscriptionErr.response?.data?.error ||
                        subscriptionErr.message ||
                        "";

                    if (
                        message.toLowerCase().includes(
                            "no active subscription"
                        )
                    ) {
                        setSubscription(null);
                    } else {
                        setSubscriptionError(
                            "Unable to load your subscription details."
                        );
                    }
                }
            } catch (err) {
                console.error("Subscription loading error:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load subscription plans. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchSubscriptionData();
    }, []);

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const formatPrice = (plan) => {
        const currency = plan.currency || "INR";

        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency,
            maximumFractionDigits: 0
        }).format(plan.price ?? 0);
    };

    const hasActiveSubscription =
        subscription?.isActive === true &&
        subscription?.isValid === true &&
        subscription?.isExpired !== true;

    const isCurrentPlan = (plan) =>
        hasActiveSubscription &&
        subscription?.planId === plan.id;

    const handleSubscribe = async (plan) => {
        try {
            setInitiatingPlanId(plan.id);
            setPaymentError("");

            const response = await api.post(
                "/api/subscriptions/subscribe",
                {
                    planId: plan.id
                }
            );

            const checkoutUrl = response.data?.checkoutUrl;

            if (!checkoutUrl) {
                throw new Error(
                    "Payment checkout URL was not returned by the server."
                );
            }

            // Redirect to Razorpay hosted checkout
            window.location.assign(checkoutUrl);

        } catch (err) {
            console.error("Payment initiation error:", err);

            setPaymentError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.message ||
                "Unable to initiate payment. Please try again."
            );

            setInitiatingPlanId(null);
        }
    };

    const subscriptionStatus = () => {
        if (!subscription) return "No Active Subscription";

        if (subscription.isExpired) return "Expired";

        if (!subscription.isActive) return "Inactive";

        if (!subscription.isValid) return "Invalid";

        return "Active";
    };

    return (
        <Box
            className="subscription-page"
            sx={{
                "--subscription-bg": theme.palette.background.default,
                "--subscription-paper": theme.palette.background.paper,
                "--subscription-text": theme.palette.text.primary,
                "--subscription-secondary": theme.palette.text.secondary,
                "--subscription-border": theme.palette.divider,
                "--subscription-table-header": theme.palette.action.hover,
                "--subscription-feature-text": theme.palette.text.secondary,
                "--subscription-shadow":
                    theme.palette.mode === "dark"
                        ? "0 5px 20px rgba(0,0,0,0.2)"
                        : "0 5px 20px rgba(15,23,42,0.05)"
            }}
        >
            {/* PAGE HEADER */}
            <Box className="subscription-header">
                <Box>
                    <Typography variant="h4" fontWeight={700}>
                        Subscription
                    </Typography>

                    <Typography color="text.secondary">
                        Manage your LibraryHub membership and plans.
                    </Typography>
                </Box>

                <Box className="subscription-header-icon">
                    <WorkspacePremium />
                </Box>
            </Box>

            {loading ? (
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "center",
                        py: 8
                    }}
                >
                    <CircularProgress />
                </Box>
            ) : (
                <>
                    {/* ERROR MESSAGE */}
                    {error && (
                        <Alert severity="error" sx={{ mb: 3 }}>
                            {error}
                        </Alert>
                    )}

                    {subscriptionError && (
                        <Alert severity="warning" sx={{ mb: 3 }}>
                            {subscriptionError}
                        </Alert>
                    )}

                    {/* CURRENT SUBSCRIPTION */}
                    <Paper className="current-subscription">
                        <Box className="current-subscription-top">
                            <Box className="current-plan-icon">
                                <WorkspacePremium />
                            </Box>

                            <Box>
                                <Typography variant="body2">
                                    YOUR CURRENT PLAN
                                </Typography>

                                <Typography variant="h5" fontWeight={700}>
                                    {subscription?.planName ||
                                        "No Active Subscription"}
                                </Typography>
                            </Box>

                            <Chip
                                label={subscriptionStatus()}
                                color={
                                    hasActiveSubscription
                                        ? "success"
                                        : "default"
                                }
                            />
                        </Box>

                        <Divider
                            sx={{
                                my: 3,
                                borderColor: "rgba(255,255,255,0.15)"
                            }}
                        />

                        <Box className="subscription-details-grid">
                            <Box className="subscription-detail">
                                <CalendarMonth />

                                <Box>
                                    <Typography variant="caption">
                                        Start Date
                                    </Typography>

                                    <Typography fontWeight={600}>
                                        {formatDate(subscription?.startDate)}
                                    </Typography>
                                </Box>
                            </Box>

                            <Box className="subscription-detail">
                                <CalendarMonth />

                                <Box>
                                    <Typography variant="caption">
                                        Expiry Date
                                    </Typography>

                                    <Typography fontWeight={600}>
                                        {formatDate(subscription?.endDate)}
                                    </Typography>
                                </Box>
                            </Box>

                            <Box className="subscription-detail">
                                <WorkspacePremium />

                                <Box>
                                    <Typography variant="caption">
                                        Maximum Books
                                    </Typography>

                                    <Typography fontWeight={600}>
                                        {subscription?.maxBooksAllowed ?? "—"}
                                    </Typography>
                                </Box>
                            </Box>

                            <Box className="subscription-detail">
                                <CurrencyRupee />

                                <Box>
                                    <Typography variant="caption">
                                        Days Remaining
                                    </Typography>

                                    <Typography fontWeight={600}>
                                        {hasActiveSubscription
                                            ? subscription.daysRemaining ?? "—"
                                            : "—"}
                                    </Typography>
                                </Box>
                            </Box>
                        </Box>
                    </Paper>

                    {paymentError && (
                        <Alert severity="error" sx={{ mb: 3 }}>
                            {paymentError}
                        </Alert>
                    )}

                    {/* PRICING HEADER */}
                    <Box className="pricing-header">
                        <Typography variant="h5" fontWeight={700}>
                            Choose Your Plan
                        </Typography>

                        <Typography color="text.secondary">
                            Explore the membership plans available in
                            LibraryHub.
                        </Typography>
                    </Box>

                    {/* SUBSCRIPTION PLANS */}
                    {plans.length === 0 ? (
                        <Alert severity="info">
                            No subscription plans are currently available.
                        </Alert>
                    ) : (
                        <Box className="subscription-plans">
                            {plans.map((plan) => (
                                <Paper
                                    key={plan.id}
                                    className={`subscription-plan-card ${
                                        plan.isFeatured ? "popular-plan" : ""
                                    }`}
                                >
                                    {plan.isFeatured && (
                                        <Chip
                                            icon={<WorkspacePremium />}
                                            label={
                                                plan.badgeText ||
                                                "Featured Plan"
                                            }
                                            className="popular-badge"
                                        />
                                    )}

                                    <Box
                                        className="plan-icon"
                                        sx={{ color: "#9333ea" }}
                                    >
                                        <WorkspacePremium />
                                    </Box>

                                    <Typography
                                        variant="h5"
                                        fontWeight={700}
                                    >
                                        {plan.name}
                                    </Typography>

                                    <Typography
                                        color="text.secondary"
                                        className="plan-description"
                                    >
                                        {plan.description ||
                                            "Library membership plan"}
                                    </Typography>

                                    <Box className="plan-price">
                                        <Typography
                                            variant="h3"
                                            fontWeight={700}
                                        >
                                            {formatPrice(plan)}
                                        </Typography>

                                        <Typography color="text.secondary">
                                            / {plan.durationDays} days
                                        </Typography>
                                    </Box>

                                    <Divider sx={{ my: 2 }} />

                                    <Typography
                                        fontWeight={600}
                                        sx={{ mb: 2 }}
                                    >
                                        What's included
                                    </Typography>

                                    <Box className="plan-features">
                                        <Box className="plan-feature">
                                            <CheckCircle />

                                            <Typography variant="body2">
                                                Borrow up to{" "}
                                                {plan.maxBooksAllowed} books
                                            </Typography>
                                        </Box>

                                        <Box className="plan-feature">
                                            <CheckCircle />

                                            <Typography variant="body2">
                                                Borrow each book for up to{" "}
                                                {plan.maxDaysPerBook} days
                                            </Typography>
                                        </Box>

                                        <Box className="plan-feature">
                                            <CheckCircle />

                                            <Typography variant="body2">
                                                {plan.durationDays}-day
                                                membership
                                            </Typography>
                                        </Box>
                                    </Box>

                                    <Box className="plan-action">
                                        <Button
                                            fullWidth
                                            variant={
                                                isCurrentPlan(plan)
                                                    ? "outlined"
                                                    : "contained"
                                            }
                                            disabled={
                                                initiatingPlanId !== null ||
                                                isCurrentPlan(plan)
                                            }
                                            onClick={() => handleSubscribe(plan)}
                                        >
                                            {initiatingPlanId === plan.id
                                                ? "Redirecting to Payment..."
                                                : isCurrentPlan(plan)
                                                    ? "Current Plan"
                                                    : "Subscribe Now"}
                                        </Button>
                                    </Box>
                                </Paper>
                            ))}
                        </Box>
                    )}

                    {/* BILLING HISTORY */}
                    <Paper className="billing-history">
                        <Box className="billing-header">
                            <Box>
                                <Typography
                                    variant="h6"
                                    fontWeight={700}
                                >
                                    Billing History
                                </Typography>

                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Your subscription payment records.
                                </Typography>
                            </Box>

                            <History
                                sx={{
                                    color: "primary.main",
                                    fontSize: 28
                                }}
                            />
                        </Box>

                        <Divider sx={{ my: 2 }} />

                        <Alert severity="info">
                            Billing history will be available after we connect
                            a secure, user-specific payment history endpoint.
                        </Alert>
                    </Paper>
                </>
            )}
        </Box>
    );
};

export default Subscription;
