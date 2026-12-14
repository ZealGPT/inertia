import { counts } from "./whenMountedCounts";

const WhenMountedFallback = () => {
  counts.fallbackRenders++;

  return <p id="when-mounted-fallback">Loading widget...</p>;
};

export default WhenMountedFallback;
