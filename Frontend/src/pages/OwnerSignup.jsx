import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import signupImg from "../assets/home.webp";
import AuthShell from "../components/ui/AuthShell";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

const BASE = import.meta.env.VITE_API_BASE_URL;

const OwnerSignup = () => {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    watch,
  } = useForm();

  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");

  const onSubmit = async (data) => {
    const payload = {
      fullName: data.fullName.trim(),
      username: data.username.trim().toLowerCase(),
      email: data.email.trim().toLowerCase(),
      phoneNo: data.phone,
      password: data.password,
    };

    try {
      setLoading(true);
      setFormError("");
      const res = await axios.post(`${BASE}/api/v1/owner/register`, payload, {
        headers: { "Content-Type": "application/json" },
      });

      if (res.status === 201 || res.status === 200) {
        toast.success("Owner signup successful! Please log in.");
        reset();
        setTimeout(() => {
          navigate("/owner-login");
        }, 1500);
      }
    } catch (err) {
      const message = err.response?.data?.message || "Signup failed";
      setFormError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AuthShell
        title="List your room"
        subtitle="Create an owner account to post rooms and manage requests."
        image={signupImg}
        footer={
          <>
            Already have an account?{" "}
            <Link to="/owner-login" className="font-semibold text-primary-600 hover:underline">
              Log in
            </Link>
          </>
        }
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {formError && (
            <p
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {formError}
            </p>
          )}
          <Input
            label="Full name"
            placeholder="Your name"
            autoComplete="name"
            error={errors.fullName?.message}
            {...register("fullName", {
              required: "Full name is required",
              minLength: {
                value: 3,
                message: "Full name must be at least 3 characters",
              },
            })}
          />
          <Input
            label="Username"
            placeholder="e.g. sharma_pg"
            autoComplete="username"
            error={errors.username?.message}
            {...register("username", {
              required: "Username is required",
              minLength: {
                value: 3,
                message: "Username must be at least 3 characters",
              },
              pattern: {
                value: /^[a-zA-Z0-9_]+$/,
                message:
                  "Username can only contain letters, numbers, and underscores",
              },
            })}
          />
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^\S+@\S+\.\S+$/,
                message: "Enter a valid email address",
              },
            })}
          />
          <Input
            label="Phone number"
            type="tel"
            placeholder="10-digit mobile number"
            autoComplete="tel"
            error={errors.phone?.message}
            {...register("phone", {
              required: "Phone number is required",
              pattern: {
                value: /^[0-9]{10,15}$/,
                message: "Phone number must be 10-15 digits",
              },
            })}
          />
          <Input
            label="Password"
            type="password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register("password", {
              required: "Password is required",
              minLength: {
                value: 8,
                message: "Password must be at least 8 characters",
              },
            })}
          />
          <Input
            label="Confirm password"
            type="password"
            placeholder="Repeat your password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword", {
              required: "Please confirm your password",
              validate: (value) =>
                value === watch("password") || "Passwords do not match",
            })}
          />
          <Button type="submit" size="lg" loading={loading} className="w-full">
            {loading ? "Signing up..." : "Sign up"}
          </Button>
        </form>
      </AuthShell>
      <ToastContainer position="top-center" autoClose={2000} />
    </>
  );
};

export default OwnerSignup;
