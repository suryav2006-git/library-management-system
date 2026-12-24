
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Paper,
    Typography
} from "@mui/material";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

import api from "../../config/api";

const PaymentSuccess = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const [status, setStatus] = useState("verifying");
    const [message, setMessage] = useState(
        "Verifying your payment..."
    );

    useEffect(() => {
        let isMounted = true;

        const updateStatus = (newStatus, newMessage) => {
            if (!isMounted) return;

            setStatus(newStatus);
            setMessage(newMessage);
        };

        const verifyPayment = async () => {
            const paymentData = {
                razorpayPaymentId: searchParams.get(
                    "razorpay_payment_id"
                ),
                razorpayPaymentLinkId: searchParams.get(
                    "razorpay_payment_link_id"
                ),
                razorpayPaymentLinkReferenceId: searchParams.get(
                    "razorpay_payment_link_reference_id"
                ),
                razorpayPaymentLinkStatus: searchParams.get(
                    "razorpay_payment_link_status"
                ),
                razorpaySignature: searchParams.get(
                    "razorpay_signature"
                )
            };

            const transactionId =
                paymentData.razorpayPaymentLinkReferenceId;

            let paymentVerified = false;

            // Step 1: Attempt normal Razorpay callback verification.
            const hasCompleteCallback = Object.values(paymentData)
                .every((value) => value && value.trim() !== "");

            if (
                hasCompleteCallback &&
                paymentData.razorpayPaymentLinkStatus.toLowerCase() === "paid"
            ) {
                try {
                    const response = await api.post(
                        "/api/payments/verify",
                        paymentData
                    );

                    paymentVerified =
                        response.data?.status === "SUCCESS";

                } catch (err) {
                    console.error(
                        "Payment verification error:",
                        err
                    );
                }
            }

            // Step 2: Reconcile if normal verification did not succeed.
            if (!paymentVerified && transactionId) {
                if (isMounted) {
                    setMessage(
                        "Checking your payment directly with the payment gateway..."
                    );
                }

                try {
                    const response = await api.post(
                        "/api/payments/reconcile",
                        null,
                        {
                            params: {
                                transactionId
                            }
                        }
                    );

                    paymentVerified =
                        response.data?.status === "SUCCESS";

                } catch (err) {
                    console.error(
                        "Payment reconciliation error:",
                        err
                    );
                }
            }

            // Step 3: Do not claim success without backend confirmation.
            if (!paymentVerified) {
                if (!transactionId) {
                    updateStatus(
                        "error",
                        "Payment callback information is incomplete. We could not identify your payment."
                    );
                    return;
                }

                updateStatus(
                    "pending",
                    "We could not confirm your payment yet. Please do not make another payment. Check your billing history or contact support if money was deducted."
                );
                return;
            }

            // Step 4: Payment is SUCCESS. Check subscription activation.
            updateStatus(
                "verifying",
                "Payment verified. Confirming your subscription activation..."
            );

            try {
                const subscriptionResponse = await api.get(
                    "/api/subscriptions/user/active"
                );

                const subscription = subscriptionResponse.data;

                const isSubscriptionActive =
                    subscription?.isActive === true &&
                    subscription?.isValid === true &&
                    subscription?.isExpired !== true;

                if (!isSubscriptionActive) {
                    updateStatus(
                        "activation_pending",
                        "Your payment was verified successfully, but your subscription activation is not yet confirmed. Please check again shortly. Do not make another payment."
                    );
                    return;
                }

                updateStatus(
                    "success",
                    `Your ${subscription.planName || "LibraryHub"} subscription is now active and ready to use.`
                );

            } catch (err) {
                console.error(
                    "Subscription activation check error:",
                    err
                );

                updateStatus(
                    "activation_pending",
                    "Your payment was verified successfully, but we could not confirm your subscription activation. Please check again shortly. Do not make another payment."
                );
            }
        };

        verifyPayment();

        return () => {
            isMounted = false;
        };
    }, [searchParams]);

    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                p: 2
            }}
        >
            <Paper
                elevation={3}
                sx={{
                    width: "100%",
                    maxWidth: 480,
                    p: 4,
                    textAlign: "center"
                }}
            >
                {status === "verifying" && (
                    <>
                        <CircularProgress sx={{ mb: 2 }} />

                        <Typography variant="h5" fontWeight={700}>
                            Verifying Payment
                        </Typography>
                    </>
                )}

                {status === "success" && (
                    <>
                        <CheckCircleIcon
                            color="success"
                            sx={{ fontSize: 64, mb: 2 }}
                        />

                        <Typography variant="h5" fontWeight={700}>
                            Payment Successful!
                        </Typography>
                    </>
                )}

                {status === "activation_pending" && (
                    <>
                        <WarningAmberIcon
                            color="warning"
                            sx={{ fontSize: 64, mb: 2 }}
                        />

                        <Typography variant="h5" fontWeight={700}>
                            Activation Pending
                        </Typography>
                    </>
                )}

                {status === "pending" && (
                    <>
                        <WarningAmberIcon
                            color="warning"
                            sx={{ fontSize: 64, mb: 2 }}
                        />

                        <Typography variant="h5" fontWeight={700}>
                            Payment Confirmation Pending
                        </Typography>
                    </>
                )}

                {status === "error" && (
                    <>
                        <ErrorIcon
                            color="error"
                            sx={{ fontSize: 64, mb: 2 }}
                        />

                        <Typography variant="h5" fontWeight={700}>
                            Payment Verification Failed
                        </Typography>
                    </>
                )}

                <Typography
                    color="text.secondary"
                    sx={{ mt: 2, mb: 3 }}
                >
                    {message}
                </Typography>

                {status !== "verifying" && (
                    <>
                        {(status === "pending" ||
                            status === "activation_pending" ||
                            status === "error") && (
                            <Alert
                                severity={
                                    status === "error"
                                        ? "error"
                                        : "warning"
                                }
                                sx={{ mb: 2 }}
                            >
                                Do not attempt another payment until the
                                current payment status has been confirmed.
                            </Alert>
                        )}

                        <Button
                            variant="contained"
                            fullWidth
                            onClick={() => navigate("/subscriptions")}
                        >
                            Back to Subscriptions
                        </Button>
                    </>
                )}
            </Paper>
        </Box>
    );
};

export default PaymentSuccess;
