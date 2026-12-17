import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  login,
  loginWithGoogle,
  checkUserDocument
} from "../services/AuthService";

export default function LoginPage(){
    const navigate = useNavigate();
    
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setSubmitting(true);

        try {
            const result = await login(email, password);

            const hasUserDoc = await checkUserDocument(
                result.user.uid
            );

            if (!hasUserDoc) {
                navigate("/consent", { replace: true });
            } else {
                navigate("/dashboard", { replace: true });
            }

        } catch (error) {
            console.error("Login error:", error);
            setError("Unable to sign in or verify your account. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }


      async function handleGoogleLogin(e) {
        e.preventDefault();

        setError("");
        setSubmitting(true);

        try {
            const result = await loginWithGoogle();

            const hasUserDoc = await checkUserDocument(
                result.user.uid
            );

            if (!hasUserDoc) {
                navigate("/consent", { replace: true });
            } else {
                navigate("/dashboard", { replace: true });
            }

        } catch (error) {
            console.error("Google login error:", error);
            setError("Google sign in or account verification failed.");
        } finally {
            setSubmitting(false);
        }
    }

    return ( 
    <div>
      <h1>Login</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && <p>{error}</p>}

        <button
          type="submit"
          disabled={submitting}
        >
          {submitting ? "Signing In..." : "Login"}
        </button>
      </form>

      <p>
        <Link to="/register">Create account</Link>
      </p>

      <p>
        <Link to="/reset-password">
          Forgot password?
        </Link>
      </p>

      <button 
      onClick={handleGoogleLogin}
      disabled={submitting}>
        {submitting ? "Signing In..." : "Continue with Google"}
      </button>

    </div>);
}