
import { useState } from "react";
import { resetPassword } from "../services/AuthService";

export default function ResetPasswordPage(){
    const [email, setEmail] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");

    async function handleSubmit(event){
        event.preventDefault();

        setSubmitting(true);
        setMessage("");

        try{
            await resetPassword(email);
            setMessage("If that email has an account, we have sent a link.");
        } catch (error) {
            const code = error.cause?.code;

            if (
                code === "auth/network-request-failed" ||
                code === "auth/too-many-requests"
            ) {
                setMessage(error.message);
            } else {
                setMessage("If that email has an account, we have sent a link.");
            }
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div>
            <h1>Reset Password</h1>
            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="email">
                        Email
                    </label>
                    <input 
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e)=>{setEmail(e.target.value)}}
                        required
                    />
                </div>
                <button type="submit" disabled = {submitting}>
                    {submitting? "Sending...":"Send Reset Link"}
                </button>
                {message && <p>{message}</p>}
            </form>
        </div>
    );
}
