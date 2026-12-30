import { useEffect, useState } from "react";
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

const AddRoom = () => {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [price, setPrice] = useState("");
  const [facilities, setFacilities] = useState([]);
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [message, setMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [createdRoom, setCreatedRoom] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const urls = images.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [images]);

  const toggleFacility = (facility) => {
    setFacilities((prev) =>
      prev.includes(facility)
        ? prev.filter((item) => item !== facility)
        : [...prev, facility]
    );
  };

  const handleImageChange = (e) => {
    setImages([...e.target.files]);
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setErrorMsg("");

    const formData = new FormData();
    formData.append("name", name);
    formData.append("address", address);
    formData.append("price", price);
    formData.append("facilities", JSON.stringify(facilities));
    images.forEach((image) => formData.append("images", image));

    const token = localStorage.getItem("ownertoken");

    try {
      const response = await axios.post(
        `${BASE}/api/v1/rooms/register`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 201) {
        setMessage(response.data.message);
        setCreatedRoom(response.data.data);
        setName("");
        setAddress("");
        setPrice("");
        setFacilities([]);
        setImages([]);
      } else {
        setErrorMsg("Failed to create room.");
      }
    } catch (error) {
      console.log(error);
      setErrorMsg(
        error.response?.data?.message ||
          "An error occurred while creating the room."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-1 text-2xl font-bold text-gray-900">Add a new room</h1>
      <p className="mb-6 text-sm text-gray-600">
        Photos, price and facilities — students see this card in the list.
      </p>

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

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-lg border border-gray-100 bg-white p-6 shadow-card"
      >
        <Input
          label="Room name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Shivneri PG, Block A"
          required
        />
        <Input
          label="Address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Area, city — used to place the room on the map"
          required
        />
        <Input
          label="Price per month (₹)"
          type="number"
          min="0"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="e.g. 5000"
          required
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
                    value={facility}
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

        <div>
          <label
            htmlFor="room-images"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Photos (up to 5)
          </label>
          <input
            id="room-images"
            type="file"
            multiple
            accept="image/*"
            onChange={handleImageChange}
            className="w-full text-sm"
          />
          {previews.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-3">
              {previews.map((src, index) => (
                <div key={src} className="relative">
                  <img
                    src={src}
                    alt={images[index]?.name || `Photo ${index + 1}`}
                    className="h-20 w-24 rounded-md object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    aria-label={`Remove ${images[index]?.name || "photo"}`}
                    className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-gray-900 text-xs text-white"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <Button type="submit" size="lg" loading={loading} className="w-full">
          {loading ? "Submitting..." : "Submit room"}
        </Button>
      </form>

      {createdRoom && (
        <div className="mt-6 rounded-lg border border-gray-100 bg-white p-4 shadow-card">
          <h2 className="mb-2 text-lg font-semibold text-gray-900">
            Room created
          </h2>
          <p className="text-sm text-gray-700">
            <strong>Name:</strong> {createdRoom.name}
          </p>
          <p className="text-sm text-gray-700">
            <strong>Address:</strong> {createdRoom.address}
          </p>
          <p className="text-sm text-gray-700">
            <strong>Price:</strong> ₹
            {Number(createdRoom.price).toLocaleString("en-IN")} / month
          </p>
          <p className="text-sm text-gray-700">
            <strong>Status:</strong> {createdRoom.status}
          </p>
          <p className="text-sm text-gray-700">
            <strong>Facilities:</strong>{" "}
            {(createdRoom.facilities || []).join(", ") || "None"}
          </p>
          <div className="mt-2 flex flex-wrap gap-3">
            {(createdRoom.images || []).map((imgUrl, idx) => (
              <img
                key={idx}
                src={imgUrl}
                alt={`Room photo ${idx + 1}`}
                className="h-20 rounded-md object-cover"
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AddRoom;
