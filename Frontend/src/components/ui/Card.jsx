import PropTypes from "prop-types";

const Card = ({ className = "", children, ...props }) => (
  <div
    {...props}
    className={`rounded-lg border border-gray-100 bg-white shadow-card ${className}`}
  >
    {children}
  </div>
);

Card.propTypes = {
  className: PropTypes.string,
  children: PropTypes.node,
};

export default Card;
