import { Deferred, Link, usePage } from "@inertiajs/solid";

type Props = { baz?: string; qux?: string };

const Baz = () => {
  const page = usePage<Props>();

  return <>{page.props.baz}</>;
};

const Qux = () => {
  const page = usePage<Props>();

  return <>{page.props.qux}</>;
};

const Both = () => {
  const page = usePage<Props>();

  return <>{`both ${page.props.baz} and ${page.props.qux}`}</>;
};

export default () => {
  return (
    <>
      <Deferred data="baz" fallback={<div>Loading baz...</div>}>
        <Baz />
      </Deferred>

      <Deferred data="qux" fallback={<div>Loading qux...</div>}>
        <Qux />
      </Deferred>

      <Deferred
        data={["baz", "qux"]}
        fallback={<div>Loading baz and qux...</div>}
      >
        <Both />
      </Deferred>

      <Link href="/deferred-props/page-2">Page 2</Link>
    </>
  );
};
