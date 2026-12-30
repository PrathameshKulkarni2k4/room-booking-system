import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import heroImage from "../assets/homeroom.webp";
import HowItWorks from "../components/HowItWorks";
import FAQ from "../components/FAQ";
import ContactUs from "../components/ContactUs";
import Button from "../components/ui/Button";

const PROMO_CARDS = [
  {
    title: "Student rooms",
    text: "Rooms and PGs near colleges",
    to: "/rooms",
    emoji: "🎓",
  },
  {
    title: "PGs and co-living",
    text: "Filter by price and facilities",
    to: "/rooms",
    emoji: "🏠",
  },
  {
    title: "List your room",
    text: "Owners: post a room in minutes",
    to: "/owner-register",
    emoji: "🔑",
  },
];

const Home = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const onSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/rooms?q=${encodeURIComponent(q)}` : "/rooms");
  };

  return (
    <div className="bg-canvas">
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 pt-6">
        <div className="grid gap-4 lg:grid-cols-[1.7fr_1fr]">
          <div className="relative overflow-hidden rounded-lg">
            <img
              src={heroImage}
              alt="Rooms for rent on RoomBuddy"
              className="h-[420px] w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-center gap-4 p-6 sm:p-10 text-white">
              <h1 className="max-w-lg text-3xl font-bold leading-tight sm:text-5xl">
                Find a room that feels like home.
              </h1>
              <p className="max-w-md text-sm text-gray-200 sm:text-base">
                PGs, flats and rooms from verified owners — no brokerage, book
                in a few clicks.
              </p>
              <form
                onSubmit={onSearch}
                className="mt-2 flex w-full max-w-md items-center gap-2 rounded-lg bg-white p-2 shadow-lg"
              >
                <label className="sr-only" htmlFor="hero-search">
                  Search by area or room name
                </label>
                <input
                  id="hero-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by area or room name"
                  className="w-full px-2 py-2 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none"
                />
                <Button type="submit" className="shrink-0">
                  Search
                </Button>
              </form>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            {PROMO_CARDS.map((card) => (
              <Link
                key={card.title}
                to={card.to}
                className="group flex items-center justify-between gap-3 rounded-lg border border-gray-100 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-300"
              >
                <span>
                  <span className="block text-base font-semibold text-gray-900 group-hover:text-primary-600">
                    {card.title}
                  </span>
                  <span className="block text-sm text-gray-600">
                    {card.text}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-50 text-lg"
                >
                  {card.emoji}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid gap-4 rounded-lg border border-gray-100 bg-white p-6 shadow-card sm:grid-cols-3">
          <div>
            <p className="text-sm font-semibold text-gray-900">
              No booking fee
            </p>
            <p className="text-sm text-gray-600">
              RoomBuddy never charges students to book.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">
              Owner contact after sign-in
            </p>
            <p className="text-sm text-gray-600">
              Numbers are hidden from the public list.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">
              Live availability
            </p>
            <p className="text-sm text-gray-600">
              A room turns Reserved the moment you request it.
            </p>
          </div>
        </div>
      </section>

      <HowItWorks />
      <FAQ />
      <ContactUs />
    </div>
  );
};

export default Home;
