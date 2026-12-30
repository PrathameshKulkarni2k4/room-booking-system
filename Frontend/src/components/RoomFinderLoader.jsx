const RoomFinderLoader = () => (
  <div className="flex min-h-[60vh] items-center justify-center bg-canvas">
    <span
      role="status"
      aria-label="Loading"
      className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent"
    />
  </div>
);

export default RoomFinderLoader;
