import { useNavigate } from "react-router-dom";
import { logout } from "../services/AuthService";

export default function DashboardPage() {
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <div>
      <h1>Dashboard</h1>

      <p>Welcome to LifeCard.</p>

      <button onClick={handleLogout}>
        Logout
      </button>
    </div>
  );
}