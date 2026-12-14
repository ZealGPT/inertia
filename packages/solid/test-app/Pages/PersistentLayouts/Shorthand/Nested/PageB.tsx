import { Link, usePage } from "@inertiajs/solid";
import NestedLayout from "@/Layouts/NestedLayout";
import SiteLayout from "@/Layouts/SiteLayout";

const PageB = () => {
  window._inertia_page_props = usePage().props;

  return (
    <div>
      <span class="text">Nested Persistent Layout - Page B</span>
      <Link href="/persistent-layouts/shorthand/nested/page-a">Page A</Link>
    </div>
  );
};

PageB.layout = [SiteLayout, NestedLayout];

export default PageB;
