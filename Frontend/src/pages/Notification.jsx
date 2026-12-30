import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";
import Button from "../components/ui/Button";

const BASE = import.meta.env.VITE_API_BASE_URL;

const getAuthHeaders = () => {
  const token =
    localStorage.getItem("ownertoken") || localStorage.getItem("usertoken");
  return {
    withCredentials: true,
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
    },
  };
};

const Notification = () => {
  const { notificationId } = useParams();
  const navigate = useNavigate();
  const { role } = useAuth();
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotification = async () => {
    // Seekers read /users/notifications, owners read /owner/notifications.
    const basePath =
      role === "owner"
        ? "/api/v1/owner/notifications"
        : "/api/v1/users/notifications";
    try {
      const res = await axios.get(
        `${BASE}${basePath}/${notificationId}`,
        getAuthHeaders()
      );
      setNotification(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch notification.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotification();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notificationId]);

  const decideBooking = async (status) => {
    try {
      await axios.patch(
        `${BASE}/api/v1/booking/${notification.booking._id}`,
        { status, notificationId: notification._id },
        getAuthHeaders()
      );
      toast.success(
        status === "approved"
          ? "Booking approved and user notified."
          : "Booking rejected and user notified."
      );
      navigate(-1);
    } catch (err) {
      toast.error(
        status === "approved"
          ? "Failed to approve booking."
          : "Failed to reject booking."
      );
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10">
        <div className="h-6 w-1/2 animate-pulse rounded bg-gray-200" />
        <div className="mt-4 h-20 w-full animate-pulse rounded bg-gray-200" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10 text-center">
        <p className="text-red-600">{error}</p>
        <Button variant="secondary" className="mt-4" onClick={() => navigate(-1)}>
          Go back
        </Button>
      </div>
    );
  }

  if (!notification) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10 text-center text-gray-600">
        No notification found.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Link
        to="/"
        className="text-sm font-medium text-primary-600 hover:underline"
      >
        ← Back
      </Link>

      <div className="mt-4 rounded-lg border border-gray-100 bg-white p-6 shadow-card">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary-600">
          {notification.type}
        </div>
        <p className="mt-2 text-lg text-gray-900">{notification.message}</p>

        <dl className="mt-4 space-y-1 text-sm text-gray-600">
          {notification.room && (
            <div>
              <dt className="inline font-medium text-gray-700">Room: </dt>
              <dd className="inline">{notification.room._id}</dd>
            </div>
          )}
          {notification.booking && (
            <div>
              <dt className="inline font-medium text-gray-700">Booking: </dt>
              <dd className="inline">{notification.booking._id}</dd>
            </div>
          )}
          <div>
            <dt className="inline font-medium text-gray-700">Created: </dt>
            <dd className="inline">
              {new Date(notification.createdAt).toLocaleString()}
            </dd>
          </div>
        </dl>

        {role === "owner" &&
          notification.type === "booking" &&
          notification.booking && (
            <div className="mt-6 flex gap-3">
              <Button onClick={() => decideBooking("approved")}>Approve</Button>
              <Button
                variant="danger"
                onClick={() => decideBooking("rejected")}
              >
                Reject
              </Button>
            </div>
          )}
      </div>
    </div>
  );
};

export default Notification;
