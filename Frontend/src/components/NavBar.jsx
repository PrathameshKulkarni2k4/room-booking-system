import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HiMenu, HiX, HiUserCircle } from "react-icons/hi";
import Button from "./ui/Button";

const NAV_LINKS = [
  { to: "/rooms", label: "Find rooms" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

const Navbar = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("usertoken") || !!localStorage.getItem("ownertoken")
  );

  useEffect(() => {
    const checkLoginStatus = () => {
      const token =
        localStorage.getItem("usertoken") || localStorage.getItem("ownertoken");
      setIsLoggedIn(!!token);
    };

    checkLoginStatus();

    const interval = setInterval(checkLoginStatus, 1000);
    const handleStorageChange = () => checkLoginStatus();
    window.addEventListener("storage", handleStorageChange);

    return () => {
      clearInterval(interval);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const handleProfileNavigation = () => {
    if (localStorage.getItem("ownertoken")) {
      navigate("/owner-profile");
    } else if (localStorage.getItem("usertoken")) {
      navigate("/user-profile");
    }
  };

  const homePath = () => {
    if (localStorage.getItem("ownertoken")) return "/owner-profile";
    if (localStorage.getItem("usertoken")) return "/rooms";
    return "/";
  };

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link
          to={homePath()}
          className="flex items-center gap-2 text-xl font-extrabold tracking-tight"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary-500 text-sm font-bold text-white">
            R
          </span>
          <span className="text-gray-900">
            Room<span className="text-primary-600">Buddy</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-6 text-sm font-medium text-gray-700 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.to}>
              <Link to={link.to} className="hover:text-primary-600">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 md:flex">
          {isLoggedIn ? (
            <Button size="sm" onClick={handleProfileNavigation}>
              <HiUserCircle className="text-lg" /> Profile
            </Button>
          ) : (
            <>
              <Link
                to="/user-login"
                className="text-sm font-semibold text-gray-700 hover:text-primary-600"
              >
                Log in
              </Link>
              <Button as={Link} to="/owner-register" size="sm">
                List your room
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          className="text-2xl text-gray-700 md:hidden"
        >
          {menuOpen ? <HiX /> : <HiMenu />}
        </button>
      </nav>

      {menuOpen && (
        <div className="border-t border-gray-100 bg-white px-4 py-4 md:hidden">
          <ul className="flex flex-col gap-1 text-sm font-medium text-gray-800">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-md px-2 py-2 hover:bg-canvas"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-3 flex flex-col gap-2">
            {isLoggedIn ? (
              <Button
                onClick={() => {
                  setMenuOpen(false);
                  handleProfileNavigation();
                }}
              >
                <HiUserCircle className="text-lg" /> Profile
              </Button>
            ) : (
              <>
                <Button
                  as={Link}
                  to="/user-login"
                  variant="secondary"
                  onClick={() => setMenuOpen(false)}
                >
                  Log in
                </Button>
                <Button
                  as={Link}
                  to="/owner-register"
                  onClick={() => setMenuOpen(false)}
                >
                  List your room
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
