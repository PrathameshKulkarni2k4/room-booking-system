import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import axios from "axios";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FaMapMarkerAlt, FaStar } from "react-icons/fa";
import roomPlaceholder from "../../room.svg";
import Button from "../components/ui/Button";
import Skeleton from "../components/ui/Skeleton";

const BASE = import.meta.env.VITE_API_BASE_URL;

const allFacilities = [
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

const DEFAULT_MIN = 1000;
const DEFAULT_MAX = 10000;

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

const formatPrice = (price) =>
  `₹${Number(price || 0).toLocaleString("en-IN")}`;

const RoomCard = ({ room, onClick }) => {
  const facilities = room.facilities || [];
  const extra = facilities.length - 3;
  const available = room.status === "Available";

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col overflow-hidden rounded-lg border border-gray-100 bg-white text-left shadow-card transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-300"
    >
      <div className="relative overflow-hidden">
        <img
          src={room.images?.[0] || roomPlaceholder}
          alt={room.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = roomPlaceholder;
          }}
          className="h-48 w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${
            available
              ? "bg-green-100 text-green-800"
              : "bg-gray-900/80 text-white"
          }`}
        >
          {room.status}
        </span>
        <span className="absolute bottom-3 left-3 rounded-md bg-white/95 px-2.5 py-1 text-sm font-bold text-gray-900 shadow">
          {formatPrice(room.price)}
          <span className="text-xs font-normal text-gray-500"> / month</span>
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-base font-semibold text-gray-900 group-hover:text-primary-600">
          {room.name}
        </h3>
        <p className="mt-1 flex items-center text-sm text-gray-600">
          <FaMapMarkerAlt className="mr-1.5 shrink-0 text-primary-500" />
          <span className="line-clamp-1">{room.address}</span>
        </p>

        {facilities.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {facilities.slice(0, 3).map((f) => (
              <span
                key={f}
                className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700"
              >
                {f}
              </span>
            ))}
            {extra > 0 && (
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
                +{extra}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="flex items-center gap-1 text-sm font-medium text-yellow-600">
            <FaStar /> {room.rating ? Number(room.rating).toFixed(1) : "New"}
          </span>
          <span className="text-sm font-semibold text-primary-600 group-hover:underline">
            View room →
          </span>
        </div>
      </div>
    </button>
  );
};

RoomCard.propTypes = {
  room: PropTypes.object.isRequired,
  onClick: PropTypes.func.isRequired,
};

const RoomCardSkeleton = () => (
  <div className="overflow-hidden rounded-lg border border-gray-100 bg-white shadow-card">
    <Skeleton className="h-48 w-full rounded-none" />
    <div className="space-y-2 p-4">
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-3 w-1/2" />
      <Skeleton className="h-3 w-1/3" />
      <Skeleton className="h-5 w-1/3" />
    </div>
  </div>
);

const AvailableRooms = () => {
  const [rooms, setRooms] = useState([]);
  const [nearbyRooms, setNearbyRooms] = useState([]);
  const [minPrice, setMinPrice] = useState(DEFAULT_MIN);
  const [maxPrice, setMaxPrice] = useState(DEFAULT_MAX);
  const [tempMinPrice, setTempMinPrice] = useState(DEFAULT_MIN);
  const [tempMaxPrice, setTempMaxPrice] = useState(DEFAULT_MAX);
  const [selectedFacilities, setSelectedFacilities] = useState([]);
  const [tempSelectedFacilities, setTempSelectedFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showNearbyRooms, setShowNearbyRooms] = useState(false);
  const [sort, setSort] = useState("newest");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  const fetchRooms = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {
        minPrice,
        maxPrice,
        ...(selectedFacilities.length && {
          facilities: selectedFacilities.join(","),
        }),
      };
      const response = await axios.get(`${BASE}/api/v1/rooms/available`, {
        params,
      });
      setRooms(response.data.data || []);
    } catch (err) {
      console.error("Error fetching rooms:", err);
      setError("Failed to load rooms. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchNearbyRooms = async () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your device.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const { latitude, longitude } = coords;
          const params = {
            latitude,
            longitude,
            radius: 5000,
            minPrice,
            maxPrice,
            ...(selectedFacilities.length && {
              facilities: selectedFacilities.join(","),
            }),
          };
          const response = await axios.get(`${BASE}/api/v1/rooms/nearby`, {
            params,
          });
          setNearbyRooms(response.data.data || []);
        } catch (err) {
          console.error("Error fetching nearby rooms:", err);
          setError("Failed to load nearby rooms. Please try again.");
        } finally {
          setLoading(false);
        }
      },
      (geoError) => {
        console.error("Geolocation error:", geoError);
        setError("Location access denied. Please allow it and try again.");
        setLoading(false);
      }
    );
  };

  useEffect(() => {
    showNearbyRooms ? fetchNearbyRooms() : fetchRooms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minPrice, maxPrice, selectedFacilities, showNearbyRooms]);

  const handleMinPriceChange = (e) => {
    setTempMinPrice(Math.min(Number(e.target.value) || 0, tempMaxPrice));
  };

  const handleMaxPriceChange = (e) => {
    setTempMaxPrice(Math.max(Number(e.target.value) || 0, tempMinPrice));
  };

  const handleFacilityChange = (facility) => {
    setTempSelectedFacilities((prev) =>
      prev.includes(facility)
        ? prev.filter((f) => f !== facility)
        : [...prev, facility]
    );
  };

  const applyFilters = () => {
    setMinPrice(tempMinPrice);
    setMaxPrice(tempMaxPrice);
    setSelectedFacilities(tempSelectedFacilities);
  };

  const resetFilters = () => {
    setTempMinPrice(DEFAULT_MIN);
    setTempMaxPrice(DEFAULT_MAX);
    setTempSelectedFacilities([]);
    setMinPrice(DEFAULT_MIN);
    setMaxPrice(DEFAULT_MAX);
    setSelectedFacilities([]);
  };

  const filtersActive =
    minPrice !== DEFAULT_MIN ||
    maxPrice !== DEFAULT_MAX ||
    selectedFacilities.length > 0;

  const source = showNearbyRooms ? nearbyRooms : rooms;

  const sortedRooms = useMemo(() => {
    const list = source.filter(
      (r) =>
        !q || `${r.name} ${r.address}`.toLowerCase().includes(q)
    );
    switch (sort) {
      case "price-asc":
        return list.sort((a, b) => a.price - b.price);
      case "price-desc":
        return list.sort((a, b) => b.price - a.price);
      case "rating":
        return list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      default:
        return list.sort(
          (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        );
    }
  }, [source, sort, q]);

  return (
    <div className="min-h-screen bg-canvas px-4 py-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 lg:flex-row">
        {/* Filter Panel */}
        <aside className="h-fit w-full shrink-0 rounded-lg border border-gray-100 bg-white p-5 shadow-card lg:sticky lg:top-24 lg:w-64">
          <h2 className="mb-4 text-lg font-semibold text-primary-600">
            Filters
          </h2>

          <fieldset className="mb-4">
            <legend className="mb-2 block text-sm font-medium text-gray-700">
              Price per month
            </legend>
            <div className="flex items-center gap-2">
              <label className="sr-only" htmlFor="min-price">
                Minimum price
              </label>
              <input
                id="min-price"
                type="number"
                min="0"
                step="500"
                value={tempMinPrice}
                onChange={handleMinPriceChange}
                className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
              />
              <span className="text-gray-400">–</span>
              <label className="sr-only" htmlFor="max-price">
                Maximum price
              </label>
              <input
                id="max-price"
                type="number"
                min="0"
                step="500"
                value={tempMaxPrice}
                onChange={handleMaxPriceChange}
                className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
              />
            </div>
            <div className="mt-3 space-y-2">
              <input
                type="range"
                aria-label="Minimum price slider"
                min="0"
                max="50000"
                step="500"
                value={tempMinPrice}
                onChange={handleMinPriceChange}
                className="w-full accent-primary-500"
              />
              <input
                type="range"
                aria-label="Maximum price slider"
                min="0"
                max="50000"
                step="500"
                value={tempMaxPrice}
                onChange={handleMaxPriceChange}
                className="w-full accent-primary-500"
              />
            </div>
          </fieldset>

          <fieldset className="mb-5">
            <legend className="mb-2 block text-sm font-medium text-gray-700">
              Facilities
            </legend>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {allFacilities.map((facility) => (
                <label key={facility} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={tempSelectedFacilities.includes(facility)}
                    onChange={() => handleFacilityChange(facility)}
                    className="accent-primary-500"
                  />
                  {facility}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex gap-2">
            <Button onClick={applyFilters} className="flex-1">
              Apply
            </Button>
            <Button
              variant="secondary"
              onClick={resetFilters}
              className="flex-1"
            >
              Reset
            </Button>
          </div>

          <Button
            variant="ghost"
            onClick={() => setShowNearbyRooms(!showNearbyRooms)}
            className="mt-4 w-full"
          >
            {showNearbyRooms ? "Back to all rooms" : "Show rooms near me"}
          </Button>
        </aside>

        {/* Results */}
        <section className="min-w-0 flex-1">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {showNearbyRooms ? "Rooms near you" : "Available rooms"}
              </h1>
              {!loading && !error && (
                <p className="mt-1 text-sm text-gray-600">
                  {sortedRooms.length}{" "}
                  {sortedRooms.length === 1 ? "room" : "rooms"} found
                  {q ? ` for “${searchParams.get("q")}”` : ""}
                  {filtersActive ? " with your filters" : ""}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="sort"
                className="mr-2 text-sm font-medium text-gray-700"
              >
                Sort
              </label>
              <select
                id="sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <RoomCardSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-lg border border-red-100 bg-red-50 p-6 text-center">
              <p className="text-red-700">{error}</p>
              <Button
                variant="secondary"
                className="mt-4"
                onClick={() =>
                  showNearbyRooms ? fetchNearbyRooms() : fetchRooms()
                }
              >
                Try again
              </Button>
            </div>
          ) : sortedRooms.length === 0 ? (
            <div className="rounded-lg border border-gray-100 bg-white p-10 text-center shadow-card">
              <p className="text-gray-700">
                {q
                  ? `No rooms match “${searchParams.get("q")}”.`
                  : "No rooms match your filters."}
              </p>
              {filtersActive && (
                <Button className="mt-4" onClick={resetFilters}>
                  Clear filters
                </Button>
              )}
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {sortedRooms.map((room) => (
                <RoomCard
                  key={room._id}
                  room={room}
                  onClick={() => navigate(`/rooms/${room._id}`)}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default AvailableRooms;
