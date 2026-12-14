import { Link } from "@inertiajs/solid";
import FnSiteLayout from "@/Layouts/FnSiteLayout";

const PageA = () => {
  return (
    <div>
      <span class="text">Simple Persistent Layout - Page A</span>
      <Link href="/persistent-layouts/function-declaration/simple/page-b">
        Page B
      </Link>
    </div>
  );
};

PageA.layout = FnSiteLayout;

export default PageA;
