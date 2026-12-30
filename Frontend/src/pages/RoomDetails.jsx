import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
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

  const renderFacility = (label, isAvailable) => (
    <div className="flex items-center gap-2 text-gray-700">
      {isAvailable ? (
        <FaCheckCircle className="text-green-500" />
      ) : (
        <FaTimesCircle className="text-red-400" />
      )}
      <span>{label}</span>
    </div>
  );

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
      await axios.post(
        `${BASE}/api/v1/rooms/${id}/feedback`,
        feedback,
        {
          headers: {
            Authorization: `Bearer ${usertoken}`,
          },
        }
      );
      toast.success("Feedback submitted!");
      setShowFeedbackForm(false);
      fetchRoomDetails();
    } catch {
      toast.error("Failed to submit feedback.");
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!room)
    return <div className="p-8 text-center text-gray-700">Room not found.</div>;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <ToastContainer />
      <h2 className="text-3xl font-bold text-[#7472E0] mb-4">{room.name}</h2>

      <Swiper
        modules={[Navigation, Pagination]}
        navigation
        pagination={{ clickable: true }}
        spaceBetween={20}
        slidesPerView={1}
        className="rounded-lg overflow-hidden mb-6 shadow-lg"
      >
        {(room.images || []).map((img, index) => (
          <SwiperSlide key={index}>
            <img
              src={img}
              alt={`Room image ${index + 1}`}
              className="w-full h-[400px] object-cover"
            />
          </SwiperSlide>
        ))}
      </Swiper>

      <p className="mb-4 text-lg font-semibold text-primary-600">
        ₹{Number(room.price).toLocaleString("en-IN")}{" "}
        <span className="text-sm font-normal text-gray-500">/ month</span>
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-xl font-semibold text-[#7472E0] mb-2">Address</h3>
          <p className="flex items-center gap-2 text-gray-700">
            <FaMapMarkerAlt className="text-[#7472E0]" />
            {room.address}
          </p>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-xl font-semibold text-[#7472E0] mb-2">
            Owner Info
          </h3>
          {room.owner ? (
            <>
              <p className="flex items-center gap-2 text-gray-700">
                <FaUserCircle className="text-[#7472E0]" />
                <strong>Name:</strong> {room.owner.fullName || room.owner.username}
              </p>
              {showContact ? (
                <p className="flex items-center gap-2 text-sm text-gray-600">
                  <FaPhoneAlt className="text-[#7472E0]" />
                  <strong>Mobile No:</strong> {contact?.phoneNo}
                </p>
              ) : (
                <button
                  type="button"
                  onClick={showContactNumber}
                  className="text-sm font-medium text-primary-600 hover:underline"
                >
                  Show contact number
                </button>
              )}
            </>
          ) : (
            <p className="text-gray-600 italic">Owner info not available</p>
          )}
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-xl font-semibold text-[#7472E0] mb-2">
            Room Status
          </h3>
          <span
            className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${room.status === "Available"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-600"
              }`}
          >
            {room.status}
          </span>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-xl font-semibold text-[#7472E0] mb-2">Rating</h3>
          <p className="flex items-center text-yellow-500">
            <FaStar className="mr-2" />
            <span className="text-gray-800">{room.rating ? Number(room.rating).toFixed(1) : "0"} / 5</span>
          </p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-xl font-semibold text-[#7472E0] mb-4">
          Facilities
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {(room.facilities || []).map((facility) =>
            renderFacility(facility, true)
          )}
        </div>
      </div>

      {!isOwner && (
        <div className="mt-8 flex flex-col items-center gap-3 text-center">
          {bookingStatus === "pending" && (
            <span className="inline-flex items-center rounded-full bg-amber-100 px-4 py-1.5 text-sm font-medium text-amber-800">
              Booking request pending — waiting for the owner
            </span>
          )}
          {bookingStatus === "approved" && (
            <span className="inline-flex items-center rounded-full bg-green-100 px-4 py-1.5 text-sm font-medium text-green-800">
              Booked
            </span>
          )}
          {!bookingStatus && room.status !== "Available" && (
            <span className="inline-flex items-center rounded-full bg-gray-100 px-4 py-1.5 text-sm font-medium text-gray-700">
              Room is {String(room.status).toLowerCase()}
            </span>
          )}
          {!bookingStatus && room.status === "Available" && (
            <button
              onClick={handleBooking}
              disabled={bookingLoading}
              className="px-6 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-full font-semibold text-lg transition duration-300 disabled:opacity-60"
            >
              {bookingLoading ? "Booking..." : "Book Now"}
            </button>
          )}
          {bookingStatus === "approved" && (
            <button
              onClick={handleUnbook}
              className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white rounded-full font-semibold text-lg transition duration-300"
            >
              Unbook
            </button>
          )}
        </div>
      )}

      <div className="bg-white p-6 rounded-lg shadow mt-6">
        <h3 className="text-xl font-semibold text-[#7472E0] mb-4">Feedback</h3>
        {(room.feedback || []).length ? (
          (room.feedback || []).map((fb, idx) => (
            <div key={idx} className="border-b pb-4 mb-4">
              <p className="text-sm text-gray-600">By: {fb.user.username}</p>
              <p className="text-gray-800">{fb.comment}</p>
              <p className="text-yellow-500 flex items-center">
                <FaStar className="mr-1" />
                {fb.rating} / 5
              </p>
              <p className="text-xs text-gray-500">
                {new Date(fb.date).toLocaleString()}
              </p>
            </div>
          ))
        ) : (
          <p className="text-gray-600 italic">No feedback yet</p>
        )}

        {!isOwner && usertoken && hasBooked && (
          <button
            onClick={() => setShowFeedbackForm(true)}
            className="mt-4 px-4 py-2 bg-[#7472E0] text-white rounded"
          >
            Add Feedback
          </button>
        )}

        {showFeedbackForm && (
          <div className="mt-4">
            <textarea
              className="w-full p-2 border rounded mb-2"
              placeholder="Write your feedback"
              value={feedback.comment}
              onChange={(e) =>
                setFeedback({ ...feedback, comment: e.target.value })
              }
            />
            <input
              type="number"
              max={5}
              min={1}
              value={feedback.rating}
              onChange={(e) =>
                setFeedback({ ...feedback, rating: parseInt(e.target.value) })
              }
              className="w-20 p-2 border rounded mb-2"
            />
            <button
              onClick={submitFeedback}
              className="px-4 py-2 bg-green-600 text-white rounded"
            >
              Submit Feedback
            </button>
          </div>
        )}
      </div>


    </div>
  );
};

export default RoomDetails;
