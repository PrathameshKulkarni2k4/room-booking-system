import { lazy, Suspense } from "react";
import { Route, Routes, Link } from "react-router-dom";
import { ToastContainer, Bounce } from "react-toastify";

import Navbar from "./components/NavBar";
import Footer from "./components/Footer";
import PrivateRoute from "./pages/PrivateRoute";
import { SocketProvider } from "./context";

// Pages load on demand so the first paint only ships the home page.
const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/Login"));
const OwnerLogin = lazy(() => import("./pages/OwnerLogin"));
const AvailableRooms = lazy(() => import("./pages/AvailableRooms"));
const RoomDetails = lazy(() => import("./pages/RoomDetails"));
const UserProfile = lazy(() => import("./pages/UserProfile"));
const AddRoom = lazy(() => import("./pages/AddRoom"));
const EditRoom = lazy(() => import("./pages/EditRoom"));
const AboutUs = lazy(() => import("./components/AboutUs"));
const ContactUs = lazy(() => import("./components/ContactUs"));
const Signup = lazy(() => import("./pages/Signup"));
const OwnerProfile = lazy(() => import("./pages/OwnerProfile"));
const OwnerSignup = lazy(() => import("./pages/OwnerSignup"));
const Notification = lazy(() => import("./pages/Notification"));
const RoomFinderLoader = lazy(() => import("./components/RoomFinderLoader"));

const PageFallback = () => (
  <div className="flex min-h-[50vh] items-center justify-center text-sm text-gray-500">
    Loading...
  </div>
);

const NotFound = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
    <h1 className="text-4xl font-bold text-gray-800 mb-2">404</h1>
    <p className="text-gray-600 mb-6">
      The page you are looking for does not exist.
    </p>
    <Link
      to="/"
      className="px-5 py-2 rounded-full bg-primary-500 text-white font-semibold"
    >
      Go home
    </Link>
  </div>
);

const App = () => {
  return (
    <SocketProvider>
      <div>
        <Navbar />
        <Suspense fallback={<PageFallback />}>
          <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/l" element={<RoomFinderLoader />} />
          <Route path="/user-login" element={<Login />} />
          <Route path="/user-register" element={<Signup />} />
          <Route path="/owner-login" element={<OwnerLogin />} />
          <Route path="/owner-register" element={<OwnerSignup />} />

          {/* Public Routes */}
          <Route path="/about" element={<AboutUs />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/rooms/:id" element={<RoomDetails />} />

          {/* Protected Routes — seeker (user) */}
          <Route
            path="/rooms"
            element={
              <PrivateRoute role="user">
                <AvailableRooms />
              </PrivateRoute>
            }
          />
          <Route
            path="/user-profile"
            element={
              <PrivateRoute role="user">
                <UserProfile />
              </PrivateRoute>
            }
          />

          {/* Protected Routes — owner */}
          <Route
            path="/owner-profile"
            element={
              <PrivateRoute role="owner">
                <OwnerProfile />
              </PrivateRoute>
            }
          />
          <Route
            path="/add-room"
            element={
              <PrivateRoute role="owner">
                <AddRoom />
              </PrivateRoute>
            }
          />
          <Route
            path="/edit-room/:roomId"
            element={
              <PrivateRoute role="owner">
                <EditRoom />
              </PrivateRoute>
            }
          />

          {/* Protected Routes — any signed-in account */}
          <Route
            path="/notifications/:notificationId"
            element={
              <PrivateRoute>
                <Notification />
              </PrivateRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        <Footer />
      </div>
      <ToastContainer
        position="top-center"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        transition={Bounce}
      />
    </SocketProvider>
  );
};

export default App;
