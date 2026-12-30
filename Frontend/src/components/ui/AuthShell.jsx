import PropTypes from "prop-types";

// Shared shell for the four auth pages: a picture on wide screens, the form
// card on the right, and the title/subtitle in one place.
const AuthShell = ({ title, subtitle, image, children, footer }) => (
  <div className="min-h-screen bg-canvas">
    <div className="mx-auto grid min-h-screen max-w-6xl lg:grid-cols-2">
      <div className="hidden p-8 lg:flex">
        <img
          src={image}
          alt=""
          aria-hidden="true"
          className="h-full w-full rounded-lg object-cover"
        />
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          {subtitle && (
            <p className="mt-1 text-sm text-gray-600">{subtitle}</p>
          )}
          <div className="mt-6 rounded-lg border border-gray-100 bg-white p-6 shadow-card sm:p-8">
            {children}
          </div>
          {footer && (
            <div className="mt-4 text-center text-sm text-gray-600">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
);

AuthShell.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  image: PropTypes.string,
  children: PropTypes.node,
  footer: PropTypes.node,
};

export default AuthShell;
