import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

import {
    observeAuth,
    checkUserDocument
} from "../services/AuthService";

export default function RequireAuth({ children }) {
    const [status, setStatus] = useState("loading");

    useEffect(() => {
        let active = true;
        let requestId = 0;

        const unsubscribe = observeAuth(async (user) => {
            const currentRequest = ++requestId;

            if (!active) return;

            setStatus("loading");

            if (!user) {
                setStatus("unauthenticated");
                return;
            }

            try {
                const hasUserDoc = await checkUserDocument(
                    user.uid
                );

                if (!active || currentRequest !== requestId) {
                    return;
                }

                setStatus(
                    hasUserDoc
                        ? "authorized"
                        : "consent-required"
                );

            } catch (error) {
                if (!active || currentRequest !== requestId) {
                    return;
                }

                console.error(
                    "Consent verification failed:",
                    error
                );

                setStatus("error");
            }
        });

        return () => {
            active = false;
            requestId++;
            unsubscribe();
        };
    }, []);

    if (status === "loading") {
        return <p>Verifying your account...</p>;
    }

    if (status === "unauthenticated") {
        return <Navigate to="/login" replace />;
    }

    if (status === "consent-required") {
        return <Navigate to="/consent" replace />;
    }

    if (status === "error") {
        return (
            <p role="alert">
                Unable to verify your consent.
                Please refresh and try again.
            </p>
        );
    }

    if (status !== "authorized") {
        return <p>Verifying your account...</p>;
    }

    return children;
}