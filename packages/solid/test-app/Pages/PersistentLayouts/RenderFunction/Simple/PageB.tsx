import { Link } from "@inertiajs/solid";
import SiteLayout from "@/Layouts/SiteLayout";

const PageB = () => {
  return (
    <div>
      <span class="text">Simple Persistent Layout - Page B</span>
      <Link href="/persistent-layouts/render-function/simple/page-a">
        Page A
      </Link>
    </div>
  );
};

PageB.layout = [SiteLayout];

export default PageB;
