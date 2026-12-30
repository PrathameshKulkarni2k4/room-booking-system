import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

const BASE = import.meta.env.VITE_API_BASE_URL;

const FACILITIES = [
  "Wi-Fi",
  "Hot Water",
  "Kitchen",
  "Parking",
  "Attach Bathroom",
  "Balcony",
  "Bed",
  "Chair",
  "Desk",
  "Wardrobe",
];

const EditRoom = () => {
  const { roomId } = useParams();
  const [status, setStatus] = useState("Available");
  const [price, setPrice] = useState("");
  const [facilities, setFacilities] = useState([]);
  const [message, setMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const res = await axios.get(`${BASE}/api/v1/rooms/${roomId}`, {
          withCredentials: true,
        });
        const room = res.data.data;
        setStatus(room.status);
        setPrice(room.price);
        setFacilities(room.facilities || []);
      } catch (err) {
        console.error("Error fetching room:", err);
        setErrorMsg("Could not load the room.");
      }
    };
    fetchRoom();
  }, [roomId]);

  const updateRoom = async () => {
    setMessage("");
    setErrorMsg("");
    try {
      setLoading(true);
      const token = localStorage.getItem("ownertoken");
      await axios.patch(
        `${BASE}/api/v1/rooms/${roomId}`,
        { price, status, facilities },
        {
          withCredentials: true,
          headers: {
            "Content-Type": "application/json",
            Authorization: token ? `Bearer ${token}` : "",
          },
        }
      );
      setMessage("Room updated successfully");
    } catch (err) {
      console.error("Error updating room:", err);
      setErrorMsg(err.response?.data?.message || "Failed to update room");
    } finally {
      setLoading(false);
    }
  };

  const toggleFacility = (facility) => {
    setFacilities((prev) =>
      prev.includes(facility)
        ? prev.filter((f) => f !== facility)
        : [...prev, facility]
    );
  };

  return (
    <div className="mx-auto mt-10 max-w-xl px-4">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Edit room</h1>

      {message && (
        <p className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
          {message}
        </p>
      )}
      {errorMsg && (
        <p
          role="alert"
          className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {errorMsg}
        </p>
      )}

      <div className="space-y-4 rounded-lg border border-gray-100 bg-white p-6 shadow-card">
        <div>
          <label
            htmlFor="room-status"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Status
          </label>
          <select
            id="room-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-md border border-gray-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
          >
            <option value="Available">Available</option>
            <option value="Booked">Booked</option>
          </select>
        </div>

        <Input
          label="Price per month (₹)"
          type="number"
          min="0"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />

        <fieldset>
          <legend className="mb-2 block text-sm font-medium text-gray-700">
            Facilities
          </legend>
          <div className="flex flex-wrap gap-2">
            {FACILITIES.map((facility) => {
              const active = facilities.includes(facility);
              return (
                <label
                  key={facility}
                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm transition ${
                    active
                      ? "border-primary-500 bg-primary-50 text-primary-700"
                      : "border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => toggleFacility(facility)}
                    className="sr-only"
                  />
                  {facility}
                </label>
              );
            })}
          </div>
        </fieldset>

        <Button onClick={updateRoom} loading={loading} className="w-full" size="lg">
          {loading ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </div>
  );
};

export default EditRoom;
