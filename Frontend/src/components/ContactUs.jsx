import { FaMapMarkerAlt, FaEnvelope, FaClock } from "react-icons/fa";

const CONTACT_EMAIL = "prathameshkulkarni22092004@gmail.com";

const ContactUs = () => {
  return (
    <section id="contact" className="py-20 px-4 bg-white w-full">
      <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">Contact Us</h2>
      <div className="mx-auto max-w-3xl space-y-6 rounded-lg border border-gray-100 bg-white p-8 shadow-card">
        <div className="flex items-start gap-4">
          <FaMapMarkerAlt className="text-primary-500 text-xl mt-1" />
          <div>
            <h3 className="font-semibold">Our Location</h3>
            <p className="text-gray-600">Pimpri-Chinchwad, Pune, Maharashtra</p>
          </div>
        </div>
        <div className="flex items-start gap-4">
          <FaEnvelope className="text-primary-500 text-xl mt-1" />
          <div>
            <h3 className="font-semibold">Email Address</h3>
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-gray-600 hover:underline">
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>
        <div className="flex items-start gap-4">
          <FaClock className="text-primary-500 text-xl mt-1" />
          <div>
            <h3 className="font-semibold">Support Hours</h3>
            <p className="text-gray-600">Mon - Fri, 9:00 AM - 6:00 PM</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactUs;
