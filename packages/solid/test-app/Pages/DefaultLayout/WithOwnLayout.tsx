import { Link } from "@inertiajs/solid";
import PageLayout from "@/Layouts/PageLayout";

const WithOwnLayout = () => {
  return (
    <div>
      <span id="text">DefaultLayout/WithOwnLayout</span>
      <Link href="/default-layout">Back to Index</Link>
    </div>
  );
};

WithOwnLayout.layout = [PageLayout];

export default WithOwnLayout;
