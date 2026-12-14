import { Link } from "@inertiajs/solid";
import SiteLayout from "@/Layouts/SiteLayout";

const PageA = () => {
  return (
    <div>
      <span class="text">Simple Persistent Layout - Page A</span>
      <Link href="/persistent-layouts/render-function/simple/page-b">
        Page B
      </Link>
    </div>
  );
};

PageA.layout = [SiteLayout];

export default PageA;
