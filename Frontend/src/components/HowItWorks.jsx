import { FaSearch, FaHome, FaCheckCircle } from "react-icons/fa";

const steps = [
  {
    icon: <FaSearch size={18} />,
    title: "Search",
    description: "Find your perfect room by location, price, or amenities",
  },
  {
    icon: <FaHome size={18} />,
    title: "Choose",
    description: "Select from our verified listings",
  },
  {
    icon: <FaCheckCircle size={18} />,
    title: "Book",
    description: "Contact owner and secure your room",
  },
];

const HowItWorks = () => {
  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-5xl px-4">
        <h2 className="text-center text-2xl font-bold text-gray-900 sm:text-3xl">
          How it works
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-gray-600">
          Three steps from search to a booked room.
        </p>

        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="rounded-lg border border-gray-100 bg-white p-6 shadow-card"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary-50 text-primary-600">
                  {step.icon}
                </span>
                <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Step {index + 1}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900">
                {step.title}
              </h3>
              <p className="mt-1 text-sm text-gray-600">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default HowItWorks;
