import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  FaMapMarkerAlt,
  FaUserCircle,
  FaStar,
  FaCheckCircle,
  FaTimesCircle,
  FaPhoneAlt,
} from "react-icons/fa";
import roomPlaceholder from "../../room.svg";
import Button from "../components/ui/Button";

const BASE = import.meta.env.VITE_API_BASE_URL;

const RoomDetails = () => {
  const { id } = useParams();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [hasBooked, setHasBooked] = useState(false);
  const [bookingStatus, setBookingStatus] = useState(null);
  const [showContact, setShowContact] = useState(false);
  const [contact, setContact] = useState(null);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [feedback, setFeedback] = useState({ comment: "", rating: 5 });

  const usertoken = localStorage.getItem("usertoken");
  const isOwner = !!localStorage.getItem("ownertoken");

  useEffect(() => {
    fetchRoomDetails();
    checkBookingStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchRoomDetails = async () => {
    try {
      const res = await axios.get(`${BASE}/api/v1/rooms/${id}`);
      setRoom(res.data.data);
    } catch (error) {
      console.error("Error fetching room data", error);
      toast.error("Failed to load room details.");
    } finally {
      setLoading(false);
    }
  };

  const checkBookingStatus = async () => {
    if (!usertoken || isOwner) return;
    try {
      const res = await axios.get(`${BASE}/api/v1/booking/user-booking/${id}`, {
        headers: {
          Authorization: `Bearer ${usertoken}`,
        },
      });
      setHasBooked(res.data.data.booked);
      setBookingStatus(res.data.data.status || null);
    } catch {
      setHasBooked(false);
      setBookingStatus(null);
    }
  };

  const showContactNumber = async () => {
    if (!usertoken) {
      toast.error("Log in to see the owner's number.");
      return;
    }
    try {
      const res = await axios.get(`${BASE}/api/v1/rooms/${id}/contact`, {
        headers: { Authorization: `Bearer ${usertoken}` },
      });
      setContact(res.data.data);
      setShowContact(true);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not load the owner's number."
      );
    }
  };

  const handleBooking = async () => {
    try {
      setBookingLoading(true);
      if (!usertoken) {
        toast.error("You must be logged in to book a room.");
        return;
      }

      const res = await axios.post(
        `${BASE}/api/v1/booking/create-booking/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${usertoken}`,
          },
        }
      );

      if (res.status === 200 || res.status === 201) {
        toast.success("Booking request sent. The owner will approve it.");
        setBookingStatus("pending");
      }
    } catch (error) {
      console.error("Booking error:", error);
      toast.error(error.response?.data?.message || "Failed to book room.");
    } finally {
      setBookingLoading(false);
    }
  };

  const handleUnbook = async () => {
    try {
      const res = await axios.delete(`${BASE}/api/v1/booking/unbook/${id}`, {
        headers: {
          Authorization: `Bearer ${usertoken}`,
        },
      });

      if (res.status === 200) {
        toast.success("Room unbooked successfully!");
        setHasBooked(false);
        setBookingStatus(null);
      }
    } catch (error) {
      console.error("Unbooking error:", error);
      toast.error("Failed to unbook room.");
    }
  };

  const submitFeedback = async () => {
    try {
      await axios.post(`${BASE}/api/v1/rooms/${id}/feedback`, feedback, {
        headers: {
          Authorization: `Bearer ${usertoken}`,
        },
      });
      toast.success("Feedback submitted!");
      setShowFeedbackForm(false);
      fetchRoomDetails();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to submit feedback."
      );
    }
  };

  const onImageError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = roomPlaceholder;
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="h-72 w-full animate-pulse rounded-lg bg-gray-200" />
        <div className="mt-6 h-6 w-1/3 animate-pulse rounded bg-gray-200" />
        <div className="mt-3 h-4 w-1/2 animate-pulse rounded bg-gray-200" />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="p-8 text-center text-gray-700">
        Room not found.{" "}
        <Link to="/rooms" className="text-primary-600 hover:underline">
          Back to rooms
        </Link>
      </div>
    );
  }

  const images = (room.images || []).filter(Boolean);
  const available = room.status === "Available";

  return (
    <div className="min-h-screen bg-canvas">
      <ToastContainer />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <Link
          to="/rooms"
          className="text-sm font-medium text-primary-600 hover:underline"
        >
          ← All rooms
        </Link>

        {/* Gallery */}
        <div className="mt-4 overflow-hidden rounded-lg">
          {images.length ? (
            <div className="grid gap-2 sm:grid-cols-4 sm:grid-rows-2">
              <div className="sm:col-span-2 sm:row-span-2">
                <img
                  src={images[0]}
                  alt={room.name}
                  onError={onImageError}
                  className="h-64 w-full object-cover sm:h-[400px]"
                />
              </div>
              {images.slice(1, 3).map((img, i) => (
                <img
                  key={i}
                  src={img}
                  alt={`${room.name} photo ${i + 2}`}
                  onError={onImageError}
                  className="hidden h-[196px] w-full object-cover sm:block"
                />
              ))}
            </div>
          ) : (
            <img
              src={roomPlaceholder}
              alt={room.name}
              className="h-64 w-full object-cover sm:h-[400px]"
            />
          )}
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          {/* Left: details */}
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                {room.name}
              </h1>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  available
                    ? "bg-green-100 text-green-800"
                    : "bg-gray-900/80 text-white"
                }`}
              >
                {room.status}
              </span>
            </div>

            <p className="mt-2 flex items-center gap-2 text-gray-600">
              <FaMapMarkerAlt className="text-primary-500" />
              {room.address}
            </p>

            <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
              <FaStar className="text-yellow-500" />
              <span className="font-semibold text-gray-900">
                {room.rating ? Number(room.rating).toFixed(1) : "0"}
              </span>
              <span>
                · {(room.feedback || []).length}{" "}
                {(room.feedback || []).length === 1 ? "review" : "reviews"}
              </span>
            </div>

            <section className="mt-8">
              <h2 className="mb-3 text-lg font-semibold text-gray-900">
                Facilities
              </h2>
              {(room.facilities || []).length ? (
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {(room.facilities || []).map((facility) => (
                    <li
                      key={facility}
                      className="flex items-center gap-2 text-sm text-gray-700"
                    >
                      <FaCheckCircle className="shrink-0 text-green-500" />
                      {facility}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500">No facilities listed.</p>
              )}
              <p className="mt-4 flex items-center gap-2 text-sm text-gray-500">
                <FaTimesCircle className="text-red-400" /> Anything not listed
                above is not included.
              </p>
            </section>

            <section className="mt-10">
              <h2 className="mb-3 text-lg font-semibold text-gray-900">
                Reviews
              </h2>
              {(room.feedback || []).length ? (
                <ul className="space-y-4">
                  {(room.feedback || []).map((fb, idx) => (
                    <li
                      key={idx}
                      className="rounded-lg border border-gray-100 bg-white p-4 shadow-card"
                    >
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-gray-800">
                          {fb.user?.username || "Student"}
                        </span>
                        <span className="flex items-center gap-1 text-yellow-600">
                          <FaStar /> {fb.rating} / 5
                        </span>
                      </div>
                      <p className="mt-2 text-gray-700">{fb.comment}</p>
                      <p className="mt-1 text-xs text-gray-500">
                        {new Date(fb.date).toLocaleDateString()}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500">
                  No reviews yet. Reviews open after your booking is approved.
                </p>
              )}

              {!isOwner && usertoken && hasBooked && !showFeedbackForm && (
                <Button
                  variant="secondary"
                  className="mt-4"
                  onClick={() => setShowFeedbackForm(true)}
                >
                  Write a review
                </Button>
              )}

              {showFeedbackForm && (
                <div className="mt-4 space-y-3 rounded-lg border border-gray-100 bg-white p-4 shadow-card">
                  <label
                    htmlFor="feedback-comment"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Your review
                  </label>
                  <textarea
                    id="feedback-comment"
                    className="w-full rounded-md border border-gray-300 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                    placeholder="How was the room?"
                    value={feedback.comment}
                    onChange={(e) =>
                      setFeedback({ ...feedback, comment: e.target.value })
                    }
                  />
                  <div className="flex items-center gap-3">
                    <label
                      htmlFor="feedback-rating"
                      className="text-sm font-medium text-gray-700"
                    >
                      Rating
                    </label>
                    <select
                      id="feedback-rating"
                      value={feedback.rating}
                      onChange={(e) =>
                        setFeedback({
                          ...feedback,
                          rating: parseInt(e.target.value, 10),
                        })
                      }
                      className="rounded-md border border-gray-300 px-2 py-1.5 text-sm"
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} / 5
                        </option>
                      ))}
                    </select>
                  </div>
                  <Button onClick={submitFeedback}>Submit review</Button>
                </div>
              )}
            </section>
          </div>

          {/* Right: booking card */}
          <aside className="h-fit lg:sticky lg:top-24">
            <div className="rounded-lg border border-gray-100 bg-white p-6 shadow-card">
              <p className="text-2xl font-bold text-gray-900">
                ₹{Number(room.price).toLocaleString("en-IN")}
                <span className="text-sm font-normal text-gray-500">
                  {" "}
                  / month
                </span>
              </p>

              {!isOwner && (
                <div className="mt-4 space-y-3">
                  {bookingStatus === "pending" && (
                    <p className="rounded-full bg-amber-100 px-4 py-2 text-center text-sm font-medium text-amber-800">
                      Request pending — waiting for the owner
                    </p>
                  )}
                  {bookingStatus === "approved" && (
                    <>
                      <p className="rounded-full bg-green-100 px-4 py-2 text-center text-sm font-medium text-green-800">
                        Booked
                      </p>
                      <Button
                        variant="danger"
                        className="w-full"
                        onClick={handleUnbook}
                      >
                        Unbook
                      </Button>
                    </>
                  )}
                  {!bookingStatus && available && (
                    <Button
                      className="w-full"
                      size="lg"
                      loading={bookingLoading}
                      onClick={handleBooking}
                    >
                      {bookingLoading ? "Booking..." : "Book now"}
                    </Button>
                  )}
                  {!bookingStatus && !available && (
                    <p className="rounded-full bg-gray-100 px-4 py-2 text-center text-sm font-medium text-gray-700">
                      Room is {String(room.status).toLowerCase()}
                    </p>
                  )}
                </div>
              )}

              <div className="mt-5 border-t pt-4">
                <p className="text-sm font-medium text-gray-900">Owner</p>
                <p className="mt-1 flex items-center gap-2 text-sm text-gray-600">
                  <FaUserCircle className="text-primary-500" />
                  {room.owner
                    ? room.owner.fullName || room.owner.username
                    : "Owner info not available"}
                </p>
                {room.owner && (
                  <div className="mt-3">
                    {showContact ? (
                      <p className="flex items-center gap-2 text-sm text-gray-700">
                        <FaPhoneAlt className="text-primary-500" />
                        {contact?.phoneNo}
                      </p>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={showContactNumber}
                      >
                        Show contact number
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default RoomDetails;
