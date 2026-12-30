import { FaUsers, FaHome, FaHeart, FaUserCircle } from "react-icons/fa";

const VALUES = [
  {
    icon: <FaUsers size={22} />,
    title: "Our Community",
    desc: "We foster a vibrant community of individuals seeking compatible roommates. Our platform empowers you to connect with others who share your lifestyle and preferences.",
  },
  {
    icon: <FaHome size={22} />,
    title: "Simple & Secure",
    desc: "Our intuitive interface makes it easy to browse profiles, send messages, and find potential roommates. We prioritize your safety with secure communication and verification processes.",
  },
  {
    icon: <FaHeart size={22} />,
    title: "Built with Care",
    desc: "RoomBuddy is built with you in mind. We're constantly working to improve our platform and provide you with the best possible experience in your roommate search.",
  },
];

const TEAM = [
  { name: "Prathamesh Kulkarni", role: "Co-founder & Developer" },
  { name: "Akash Kumbhar", role: "Co-founder & Developer" },
  { name: "Rugved Kumbhar", role: "Co-founder & Developer" },
];

const AboutUs = () => {
  return (
    <div className="bg-canvas py-16">
      <div className="mx-auto max-w-5xl px-4">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            Connecting you to your perfect room buddy
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-gray-600">
            At RoomBuddy, we believe that finding the right roommate can
            transform your living experience. We&apos;re passionate about
            creating a platform that makes this process easy, safe, and even
            enjoyable.
          </p>
        </div>

        {/* Core values */}
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {VALUES.map((item) => (
            <div
              key={item.title}
              className="rounded-lg border border-gray-100 bg-white p-6 shadow-card"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-md bg-primary-50 text-primary-600">
                {item.icon}
              </div>
              <h2 className="text-lg font-semibold text-gray-900">
                {item.title}
              </h2>
              <p className="mt-1 text-sm text-gray-600">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Mission */}
        <div className="mt-12 rounded-lg border border-gray-100 bg-white p-8 shadow-card">
          <h2 className="text-xl font-semibold text-gray-900">Our mission</h2>
          <p className="mt-2 text-gray-600">
            Our mission is to simplify the process of finding compatible
            roommates, fostering positive living environments, and building
            lasting connections. We believe that everyone deserves a
            comfortable and harmonious home.
          </p>
        </div>

        {/* Team */}
        <div className="mt-12">
          <h2 className="text-xl font-semibold text-gray-900">Meet the team</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {TEAM.map((member) => (
              <div
                key={member.name}
                className="flex flex-col items-center rounded-lg border border-gray-100 bg-white p-6 text-center shadow-card"
              >
                <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 text-primary-600">
                  <FaUserCircle size={36} />
                </div>
                <h3 className="text-base font-semibold text-gray-900">
                  {member.name}
                </h3>
                <p className="text-sm text-gray-600">{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
