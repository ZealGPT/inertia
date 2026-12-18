import type { JSX } from '@solidjs/web'

const Layout = (props: { title?: string; children?: JSX.Element }) => (
  <div id="layout">
    <h1>{props.title}</h1>
    {props.children}
  </div>
)

const Page = () => <div id="page">Array layout page</div>

Page.layout = [[Layout, { title: 'Arrow layout in an array' }]]

export default Page
