// An arrow function can't be told apart from a layout callback, so using one as
// the layout component is reported instead of silently rendering nothing
const Page = () => <div id="page">Arrow layout page</div>

Page.layout = (props: { children?: unknown }) => <div id="layout">{props.children as never}</div>

export default Page
