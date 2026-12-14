import { Link, WhenMounted } from "@inertiajs/solid";
import WhenMountedChild from "@/Components/WhenMountedChild";
import WhenMountedFallback from "@/Components/WhenMountedFallback";

const clientPath = () => window.location.pathname;

export default () => (
  <div>
    <h1 data-testid="ssr-title">SSR WhenMounted</h1>

    {/* Solid creates JSX children lazily, so `window` can be used directly in the children */}
    <WhenMounted fallback={<WhenMountedFallback />}>
      <p data-testid="when-mounted-content">Client path: {clientPath()}</p>
      <WhenMountedChild />
    </WhenMounted>

    <Link data-testid="leave-link" href="/ssr/page2">
      Leave
    </Link>
    <Link data-testid="revisit-link" href="/ssr/when-mounted">
      Revisit
    </Link>
  </div>
);
