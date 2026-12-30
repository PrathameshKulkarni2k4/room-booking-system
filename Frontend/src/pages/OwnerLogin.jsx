import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import loginImage from "../assets/home.webp";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAuth } from "../context/AuthContext";
import AuthShell from "../components/ui/AuthShell";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

const OwnerLogin = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginOwner } = useAuth();
  const [formData, setFormData] = useState({ identifier: "", password: "" });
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
      const payload = { password: formData.password };

      // Determine whether user entered email or username
      if (formData.identifier.includes("@")) {
        payload.email = formData.identifier;
      } else {
        payload.username = formData.identifier;
      }

      await loginOwner(payload);

      toast.success("Owner login successful!");
      const from = location.state?.from?.pathname || "/owner-profile";
      navigate(from, { replace: true });
    } catch (error) {
      const message =
        error.response?.data?.message || "Login failed! Try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AuthShell
        title="Owner login"
        subtitle="Manage your rooms and booking requests."
        image={loginImage}
        footer={
          <>
            Want to list a room?{" "}
            <Link to="/owner-register" className="font-semibold text-primary-600 hover:underline">
              Create an owner account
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
            label="Username or email"
            name="identifier"
            autoComplete="username"
            placeholder="Your username or email"
            value={formData.identifier}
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

export default OwnerLogin;
