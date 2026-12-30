import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaHome } from "react-icons/fa";
import { useSocket } from "../context/SocketContext.jsx";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

const BASE = import.meta.env.VITE_API_BASE_URL;

const getAuthHeaders = () => {
  const token = localStorage.getItem("usertoken");
  return {
    withCredentials: true,
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
    },
  };
};

const UserProfile = () => {
  const socket = useSocket();
  const navigate = useNavigate();

  const [userData, setUserData] = useState({
    fullName: "",
    username: "",
    email: "",
    phoneNo: "",
  });
  const [editMode, setEditMode] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [isClearing, setIsClearing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [userRooms, setUserRooms] = useState([]);

  const fetchUserProfile = async () => {
    try {
      const res = await axios.get(
        `${BASE}/api/v1/users/profile`,
        getAuthHeaders()
      );
      if (res.data.success) {
        const { user, notifications: notes } = res.data.data;
        setUserData(user);
        setNotifications(notes);
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
    }
  };

  const fetchAllocatedRooms = async () => {
    try {
      const response = await axios.get(
        `${BASE}/api/v1/booking/user-rooms`,
        getAuthHeaders()
      );
      setUserRooms(response.data.data || []);
    } catch (error) {
      console.error("Error fetching allocated rooms:", error);
      setErrorMsg(
        error.response?.data?.message || "Failed to fetch allocated rooms."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserProfile();
    fetchAllocatedRooms();
    if (!socket) return;

    const handleNewNotification = (notification) => {
      setNotifications((prev) => [notification, ...prev]);
    };

    socket.on("new-notification", handleNewNotification);
    return () => socket.off("new-notification", handleNewNotification);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket]);

  const handleInputChange = (e) => {
    setUserData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePasswordChange = (e) => {
    setPasswordData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.patch(
        `${BASE}/api/v1/users/profile`,
        userData,
        getAuthHeaders()
      );
      setMessage(res.data.message);
      setError("");
      setEditMode(false);
    } catch (err) {
      setMessage("");
      setError(err.response?.data?.message || "Update failed");
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.patch(
        `${BASE}/api/v1/users/profile/password`,
        passwordData,
        getAuthHeaders()
      );
      setMessage(res.data.message);
      setError("");
      setPasswordData({ oldPassword: "", newPassword: "" });
      setShowPasswordForm(false);
    } catch (err) {
      setMessage("");
      setError(err.response?.data?.message || "Password change failed");
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post(`${BASE}/api/v1/users/logout`, {}, getAuthHeaders());
      localStorage.clear();
      window.location.href = "/";
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Failed to log out");
    }
  };

  const clearNotifications = async () => {
    setIsClearing(true);
    try {
      await axios.delete(
        `${BASE}/api/v1/users/notifications/clear`,
        getAuthHeaders()
      );
      setNotifications([]);
    } catch (error) {
      console.error("Failed to clear notifications:", error);
    } finally {
      setIsClearing(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="h-8 w-1/3 animate-pulse rounded bg-gray-200" />
        <div className="mt-6 h-40 w-full animate-pulse rounded-lg bg-gray-200" />
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-gray-700">
        <p>{errorMsg}</p>
        <Button variant="secondary" onClick={fetchAllocatedRooms}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas py-8">
      <div className="mx-auto max-w-5xl px-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Your profile</h1>
            <p className="mt-1 text-sm text-gray-600">
              Signed in as {userData.email}
            </p>
          </div>
          <Button variant="secondary" onClick={handleLogout}>
            Log out
          </Button>
        </div>

        {(message || error) && (
          <p
            role={error ? "alert" : "status"}
            className={`mt-4 rounded-md border px-3 py-2 text-sm ${
              message
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {message || error}
          </p>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          {/* Left: personal info + password */}
          <div className="space-y-6">
            <section className="rounded-lg border border-gray-100 bg-white p-6 shadow-card">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">
                  Personal information
                </h2>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setEditMode(!editMode);
                    if (editMode) fetchUserProfile();
                  }}
                >
                  {editMode ? "Cancel" : "Edit profile"}
                </Button>
              </div>

              <form
                onSubmit={handleUpdateProfile}
                className="mt-4 grid gap-4 sm:grid-cols-2"
              >
                <Input
                  label="Full name"
                  name="fullName"
                  value={userData.fullName || ""}
                  onChange={handleInputChange}
                  readOnly={!editMode}
                />
                <Input
                  label="Username"
                  name="username"
                  value={userData.username || ""}
                  onChange={handleInputChange}
                  readOnly={!editMode}
                />
                <Input
                  label="Phone number"
                  name="phoneNo"
                  value={userData.phoneNo || ""}
                  onChange={handleInputChange}
                  readOnly={!editMode}
                />
                <Input
                  label="Email"
                  name="email"
                  value={userData.email || ""}
                  readOnly
                />

                {editMode && (
                  <div className="sm:col-span-2 flex justify-end">
                    <Button type="submit">Save changes</Button>
                  </div>
                )}
              </form>
            </section>

            <section className="rounded-lg border border-gray-100 bg-white p-6 shadow-card">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">
                  Password
                </h2>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setShowPasswordForm(!showPasswordForm)}
                >
                  {showPasswordForm ? "Cancel" : "Change password"}
                </Button>
              </div>

              {showPasswordForm && (
                <form onSubmit={handleChangePassword} className="mt-4 space-y-4">
                  <Input
                    label="Old password"
                    type="password"
                    name="oldPassword"
                    value={passwordData.oldPassword}
                    onChange={handlePasswordChange}
                    autoComplete="current-password"
                  />
                  <Input
                    label="New password"
                    type="password"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    autoComplete="new-password"
                    hint="At least 8 characters"
                  />
                  <Button type="submit">Update password</Button>
                </form>
              )}
            </section>
          </div>

          {/* Right: notifications + booked rooms */}
          <div className="space-y-6">
            <section className="rounded-lg border border-gray-100 bg-white p-6 shadow-card">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">
                  Notifications
                  {notifications.length > 0 && (
                    <span className="ml-2 rounded-full bg-primary-50 px-2 py-0.5 text-xs font-semibold text-primary-700">
                      {notifications.length}
                    </span>
                  )}
                </h2>
                {notifications.length > 0 && (
                  <button
                    className={`text-xs text-primary-600 hover:underline ${
                      isClearing ? "cursor-not-allowed opacity-50" : ""
                    }`}
                    disabled={isClearing}
                    onClick={clearNotifications}
                  >
                    {isClearing ? "Clearing..." : "Clear all"}
                  </button>
                )}
              </div>

              {notifications.length > 0 ? (
                <ul className="mt-3 divide-y divide-gray-100">
                  {notifications.map((note, i) => (
                    <li key={note._id || i}>
                      <button
                        type="button"
                        className="w-full py-3 text-left hover:bg-gray-50"
                        onClick={() => {
                          if (note._id) navigate(`/notifications/${note._id}`);
                        }}
                      >
                        <p className="text-sm text-gray-800">{note.message}</p>
                        <p className="mt-0.5 text-xs text-gray-500">
                          {new Date(note.createdAt).toLocaleString()}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-gray-500">
                  No notifications yet.
                </p>
              )}
            </section>

            <section className="rounded-lg border border-gray-100 bg-white p-6 shadow-card">
              <h2 className="text-lg font-semibold text-gray-900">
                Booked rooms
              </h2>

              {userRooms.length > 0 ? (
                <ul className="mt-3 space-y-3">
                  {userRooms.map((room) => (
                    <li key={room._id}>
                      <button
                        type="button"
                        onClick={() => navigate(`/rooms/${room._id}`)}
                        className="w-full rounded-md border border-gray-100 p-3 text-left hover:bg-gray-50"
                      >
                        <p className="text-sm font-semibold text-gray-900">
                          {room.name}
                        </p>
                        <p className="text-xs text-gray-600">{room.address}</p>
                        <p className="mt-1 text-sm font-semibold text-primary-600">
                          ₹{Number(room.price).toLocaleString("en-IN")} / month
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="mt-3 text-center text-gray-500">
                  <FaHome className="mx-auto mb-2 text-3xl text-gray-300" />
                  <p className="text-sm">No rooms booked yet.</p>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
