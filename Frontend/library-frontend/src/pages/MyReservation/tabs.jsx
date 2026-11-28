import {
    AllInbox,
    HourglassBottom,
    CalendarMonth,
    CheckCircle,
    Close,
    AccessAlarm,
} from "@mui/icons-material";

export const tabs = [
    {
        label: "All Reservations",
        icon: <AllInbox />,
        status: "ALL",
    },
    {
        label: "Pending",
        icon: <HourglassBottom />,
        status: "PENDING",
    },
    {
        label: "Available",
        icon: <CalendarMonth />,
        status: "AVAILABLE",
    },
    {
        label: "Fulfilled",
        icon: <CheckCircle />,
        status: "FULFILLED",
    },
    {
        label: "Cancelled",
        icon: <Close />,
        status: "CANCELLED",
    },
    {
        label: "Expired",
        icon: <AccessAlarm />,
        status: "EXPIRED",
    },
];