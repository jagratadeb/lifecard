import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../services/AuthService";
import { loginWithGoogle } from "../services/AuthService";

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
            await login(email, password);
            navigate("/dashboard");
        } catch {
            setError("Unable to sign in. Please check your email and password.");
        } finally {
            setSubmitting(false);
        }
    }

    async function handleGoogleLogin() {
      try {
        setError("");
        setSubmitting(true);
        
        await loginWithGoogle();
        navigate("/dashboard");
      } catch (error) {
        setError("Google sign in failed.");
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