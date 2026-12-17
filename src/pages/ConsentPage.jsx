import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";

import { auth } from "../firebase/firebaseClient";
import {
  createUserDoc,
  getUserDoc
} from "../repositories/UserRepository";

export default function ConsentPage() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        setLoading(false);
        navigate("/login", { replace: true });
        return;
      }

      try {
        const existingDoc = await getUserDoc(currentUser.uid);

        if (existingDoc !== null) {
          navigate("/dashboard", { replace: true });
          return;
        }

        setUser(currentUser);
      } catch (err) {
        console.error("User document check failed:", err);
        setError("Unable to verify your account. Please try again.");
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  // Save user consent
  async function handleConsent(event) {
    event.preventDefault();

    if (!consent) {
      setError("You must accept the privacy consent.");
      return;
    }

    if (!user) {
      setError("Please log in again.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      await createUserDoc(user.uid, "v1.0");

      navigate("/dashboard", { replace: true });
    } catch (err) {
      console.error("Consent save failed:", err);
      setError("Unable to save consent. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p>Checking your account...</p>;
  }

  return (
    <div>
      <h1>Privacy Consent</h1>

      <p>
        Welcome to LifeCard!
      </p>

      <p>
        Before continuing, please review and accept
        our privacy consent.
      </p>

      <form onSubmit={handleConsent}>
        <div>
          <label htmlFor="consent">
            <input
              id="consent"
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              disabled={submitting}
            />

            I have read and agree to the Privacy Policy
            and consent to the processing of my data.
          </label>
        </div>

        {error && <p role="alert">{error}</p>}

        <button
          type="submit"
          disabled={!consent || submitting || !user}
        >
          {submitting ? "Saving Consent..." : "Accept and Continue"}
        </button>
      </form>
    </div>
  );
}