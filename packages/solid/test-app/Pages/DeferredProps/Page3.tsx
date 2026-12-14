import { Deferred, usePage } from "@inertiajs/solid";

type Props = { alpha?: string; beta?: string };

const Alpha = () => {
  const page = usePage<Props>();

  return <>{page.props.alpha}</>;
};

const Beta = () => {
  const page = usePage<Props>();

  return <>{page.props.beta}</>;
};

export default () => {
  return (
    <>
      <Deferred data="alpha" fallback={<div>Loading alpha...</div>}>
        <Alpha />
      </Deferred>

      <Deferred data="beta" fallback={<div>Loading beta...</div>}>
        <Beta />
      </Deferred>
    </>
  );
};
