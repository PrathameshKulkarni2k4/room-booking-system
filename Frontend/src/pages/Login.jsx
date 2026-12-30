import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import signupImg from "../assets/home.webp";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAuth } from "../context/AuthContext";
import AuthShell from "../components/ui/AuthShell";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginUser } = useAuth();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (formError) setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    try {
      setLoading(true);
      setFormError("");
      const data = await loginUser(formData);
      toast.success(data.message || "Login successful!");
      // Return to the page the guard sent the user away from.
      const from = location.state?.from?.pathname || "/rooms";
      setTimeout(() => {
        navigate(from, { replace: true });
      }, 1200);
    } catch (error) {
      const message =
        error.response?.data?.message || "Login failed. Try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AuthShell
        title="Welcome back"
        subtitle="Log in to find and book a room."
        image={signupImg}
        footer={
          <>
            New to RoomBuddy?{" "}
            <Link to="/user-register" className="font-semibold text-primary-600 hover:underline">
              Create an account
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError && (
            <p
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {formError}
            </p>
          )}
          <Input
            label="Email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <Input
            label="Password"
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="Your password"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <Button type="submit" size="lg" loading={loading} className="w-full">
            {loading ? "Logging in..." : "Log in"}
          </Button>
        </form>
      </AuthShell>
      <ToastContainer position="top-center" autoClose={2000} />
    </>
  );
};

export default Login;
