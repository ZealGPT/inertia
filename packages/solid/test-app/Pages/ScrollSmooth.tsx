import { Link } from '@inertiajs/solid'
import { onSettled } from 'solid-js'

export default (props: { page: 'long' | 'short' }) => {
  onSettled(() => {
    document.documentElement.style.scrollBehavior = 'smooth'
    return () => {
      document.documentElement.style.scrollBehavior = ''
    }
  })

  return (
    <div>
      <h1>{props.page === 'long' ? 'Long Page' : 'Short Page'}</h1>

      <div style={{ height: props.page === 'long' ? '2000px' : '100px' }}></div>

      {props.page === 'long' ? (
        <Link href="/scroll-smooth/short">Go to Short Page</Link>
      ) : (
        <Link href="/scroll-smooth/long">Go to Long Page</Link>
      )}
    </div>
  )
}
