import PropTypes from "prop-types";

const Skeleton = ({ className = "" }) => (
  <div aria-hidden="true" className={`animate-pulse rounded-md bg-gray-200 ${className}`} />
);

export default Skeleton;

Skeleton.propTypes = {
  className: PropTypes.string,
};
