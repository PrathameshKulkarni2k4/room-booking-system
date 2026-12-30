import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 pt-12 pb-6">
      <div className="max-w-7xl mx-auto px-4 grid sm:grid-cols-3 gap-10 text-sm">
        <div>
          <h4 className="text-white font-semibold mb-4">SERVICES</h4>
          <ul className="space-y-2">
            <li>
              <Link to="/rooms" className="hover:text-white">Find Rooms</Link>
            </li>
            <li>
              <Link to="/owner-register" className="hover:text-white">Post Your Room</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-4">INFORMATION</h4>
          <ul className="space-y-2">
            <li>
              <Link to="/about" className="hover:text-white">About Us</Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-white">Contact Us</Link>
            </li>
            <li>
              <Link to="/#faq" className="hover:text-white">FAQ</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-4">ACCOUNT</h4>
          <ul className="space-y-2">
            <li>
              <Link to="/user-login" className="hover:text-white">User Login</Link>
            </li>
            <li>
              <Link to="/owner-login" className="hover:text-white">Owner Login</Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-gray-700 mt-10 pt-6 text-center">
        <h2 className="text-2xl font-bold text-white mb-2">RoomBuddy</h2>
        <p className="text-sm text-gray-400">
          &copy; {new Date().getFullYear()} RoomBuddy. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
