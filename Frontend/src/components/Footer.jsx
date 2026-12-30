import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="border-t border-gray-100 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-10 text-sm sm:grid-cols-3">
          <div>
            <h4 className="mb-4 font-semibold text-gray-900">SERVICES</h4>
            <ul className="space-y-2 text-gray-600">
              <li>
                <Link to="/rooms" className="hover:text-primary-600">
                  Find Rooms
                </Link>
              </li>
              <li>
                <Link to="/owner-register" className="hover:text-primary-600">
                  Post Your Room
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-semibold text-gray-900">INFORMATION</h4>
            <ul className="space-y-2 text-gray-600">
              <li>
                <Link to="/about" className="hover:text-primary-600">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-primary-600">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/#faq" className="hover:text-primary-600">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-semibold text-gray-900">ACCOUNT</h4>
            <ul className="space-y-2 text-gray-600">
              <li>
                <Link to="/user-login" className="hover:text-primary-600">
                  User Login
                </Link>
              </li>
              <li>
                <Link to="/owner-login" className="hover:text-primary-600">
                  Owner Login
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-6">
          <Link
            to="/"
            className="flex items-center gap-2 text-lg font-extrabold tracking-tight"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary-500 text-xs font-bold text-white">
              R
            </span>
            <span className="text-gray-900">
              Room<span className="text-primary-600">Buddy</span>
            </span>
          </Link>
          <p className="text-sm text-gray-500">
            &copy; {new Date().getFullYear()} RoomBuddy. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
