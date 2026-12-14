import { Link } from "@inertiajs/solid";
import FnSiteLayout from "@/Layouts/FnSiteLayout";

const PageB = () => {
  return (
    <div>
      <span class="text">Simple Persistent Layout - Page B</span>
      <Link href="/persistent-layouts/function-declaration/simple/page-a">
        Page A
      </Link>
    </div>
  );
};

PageB.layout = FnSiteLayout;

export default PageB;
