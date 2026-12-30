import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { FaEdit, FaTrash, FaHome } from "react-icons/fa";
import { useSocket } from "../context/SocketContext";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

const BASE = import.meta.env.VITE_API_BASE_URL;

const getAuthHeaders = () => {
  const token = localStorage.getItem("ownertoken");
  return {
    withCredentials: true,
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
    },
  };
};

const OwnerProfile = () => {
  const socket = useSocket();
  const navigate = useNavigate();
  const [ownerData, setOwnerData] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [isClearing, setIsClearing] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchOwnerProfile = async () => {
    setLoadError("");
    try {
      const res = await axios.get(
        `${BASE}/api/v1/owner/profile`,
        getAuthHeaders()
      );
      if (res.data.success) {
        const { owner, notifications: notes } = res.data.data;
        setOwnerData(owner);
        setNotifications(notes);
      }
    } catch (error) {
      console.error("Error fetching owner profile:", error);
      setLoadError("Could not load your profile. Please try again.");
    }
  };

  useEffect(() => {
    fetchOwnerProfile();
    if (!socket) return;

    const handleNewNotification = (notification) => {
      setNotifications((prev) => [notification, ...prev]);
    };

    socket.on("new-notification", handleNewNotification);
    return () => socket.off("new-notification", handleNewNotification);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket]);

  const handleInputChange = (e) => {
    setOwnerData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleUpdateOwnerDetails = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.patch(
        `${BASE}/api/v1/owner/profile`,
        {
          fullName: ownerData.fullName,
          username: ownerData.username,
          phoneNo: ownerData.phoneNo,
        },
        getAuthHeaders()
      );
      setMessage(res.data.message);
      setError("");
      setEditMode(false);
      fetchOwnerProfile();
    } catch (err) {
      setMessage("");
      setError(err.response?.data?.message || "Update failed");
    }
  };

  const handleDeleteRoom = async (roomId) => {
    try {
      setDeleting(true);
      await axios.delete(`${BASE}/api/v1/rooms/${roomId}`, getAuthHeaders());
      setOwnerData((prevData) => ({
        ...prevData,
        rooms: prevData.rooms.filter((room) => room._id !== roomId),
      }));
      setMessage("Room deleted successfully!");
    } catch (error) {
      console.error("Failed to delete room:", error);
      setError("Failed to delete room.");
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post(`${BASE}/api/v1/owner/logout`, {}, getAuthHeaders());
      localStorage.clear();
      window.location.href = "/";
    } catch (error) {
      console.error("Logout failed:", error);
      setError("Failed to log out.");
    }
  };

  const clearNotifications = async () => {
    setIsClearing(true);
    try {
      await axios.delete(
        `${BASE}/api/v1/owner/notifications/clear`,
        getAuthHeaders()
      );
      setNotifications([]);
    } catch (error) {
      console.error("Failed to clear notifications:", error);
    } finally {
      setIsClearing(false);
    }
  };

  if (!ownerData) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-gray-700">
        {loadError ? (
          <>
            <p>{loadError}</p>
            <Button variant="secondary" onClick={fetchOwnerProfile}>
              Retry
            </Button>
          </>
        ) : (
          "Loading profile..."
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas py-8">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Your rooms</h1>
            <p className="mt-1 text-sm text-gray-600">
              Signed in as {ownerData.email}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button as={Link} to="/add-room">
              Add new room
            </Button>
            <Button variant="secondary" onClick={handleLogout}>
              Log out
            </Button>
          </div>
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
          {/* Left: rooms */}
          <section>
            <h2 className="mb-3 text-lg font-semibold text-gray-900">
              Listed rooms
              {ownerData.rooms?.length > 0 && (
                <span className="ml-2 rounded-full bg-primary-50 px-2 py-0.5 text-xs font-semibold text-primary-700">
                  {ownerData.rooms.length}
                </span>
              )}
            </h2>

            {ownerData.rooms?.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {ownerData.rooms.map((room) => (
                  <div
                    key={room._id}
                    className="flex flex-col rounded-lg border border-gray-100 bg-white p-5 shadow-card"
                  >
                    <button
                      type="button"
                      onClick={() => navigate(`/rooms/${room._id}`)}
                      className="text-left"
                    >
                      <h3 className="text-base font-semibold text-gray-900 hover:text-primary-600">
                        {room.name}
                      </h3>
                      <p className="mt-1 text-sm text-gray-600">
                        {room.address}
                      </p>
                      <p className="mt-2 text-sm font-semibold text-primary-600">
                        ₹{Number(room.price).toLocaleString("en-IN")} / month
                      </p>
                    </button>

                    <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                      <Link
                        to={`/edit-room/${room._id}`}
                        className="inline-flex items-center gap-2 text-sm font-medium text-primary-600 hover:underline"
                      >
                        <FaEdit /> Edit
                      </Link>
                      <button
                        onClick={() => setPendingDelete(room)}
                        className="inline-flex items-center gap-2 text-sm font-medium text-red-600 hover:underline"
                      >
                        <FaTrash /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-gray-100 bg-white p-10 text-center text-gray-500 shadow-card">
                <FaHome className="mx-auto mb-3 text-4xl text-gray-300" />
                <p className="text-sm">No rooms listed yet.</p>
                <Button as={Link} to="/add-room" className="mt-4">
                  Add your first room
                </Button>
              </div>
            )}
          </section>

          {/* Right: profile + notifications */}
          <div className="space-y-6">
            <section className="rounded-lg border border-gray-100 bg-white p-6 shadow-card">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">
                  Your details
                </h2>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setEditMode(!editMode)}
                >
                  {editMode ? "Cancel" : "Edit"}
                </Button>
              </div>

              <form
                onSubmit={handleUpdateOwnerDetails}
                className="mt-4 space-y-4"
              >
                <Input
                  label="Full name"
                  name="fullName"
                  value={ownerData.fullName || ""}
                  onChange={handleInputChange}
                  readOnly={!editMode}
                />
                <Input
                  label="Username"
                  name="username"
                  value={ownerData.username || ""}
                  onChange={handleInputChange}
                  readOnly={!editMode}
                />
                <Input
                  label="Phone number"
                  name="phoneNo"
                  value={ownerData.phoneNo || ""}
                  onChange={handleInputChange}
                  readOnly={!editMode}
                />
                {editMode && (
                  <Button type="submit" className="w-full">
                    Save changes
                  </Button>
                )}
              </form>
            </section>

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
                  {notifications.map((note, index) => (
                    <li key={note._id || index}>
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
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete this room?"
        message={
          pendingDelete
            ? `"${pendingDelete.name}" will be removed from your listings. This cannot be undone.`
            : ""
        }
        confirmLabel={deleting ? "Deleting..." : "Delete room"}
        loading={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => pendingDelete && handleDeleteRoom(pendingDelete._id)}
      />
    </div>
  );
};

export default OwnerProfile;
