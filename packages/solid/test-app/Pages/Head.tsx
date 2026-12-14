import { Head } from "@inertiajs/solid";

// Solid follows the DOM for attribute values (`undefined`, `null` and `false` remove
// the attribute, `true` sets it without a value), so other types are passed as strings
const value = (content: unknown) => String(content);

export default () => {
  return (
    <>
      <Head title="Test Head Component">
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content='This is an "escape" example' />
        <meta name="undefined" content={value(undefined)} />
        <meta name="number" content={value(0)} />
        <meta name="boolean" content={value(true)} />
        <meta name="false" content={value(false)} />
        <meta name="null" content={value(null)} />
        <meta name="float" content={value(3.14)} />
        <meta name="xss" content="<script>alert('xss')</script>" />
        <meta name="ampersand" content="Laravel & Inertia" />
        <meta name="unicode" content="Hélló! 🎉" />
      </Head>

      <h1 style={{ "font-size": "40px" }}>Head Component</h1>
    </>
  );
};
