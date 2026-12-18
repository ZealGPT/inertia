import { WhenVisible } from '@inertiajs/solid'

export default () => {
  return (
    <div style={{ 'margin-top': '5000px' }}>
      <WhenVisible data="lazyData" always fallback={<div>Loading lazy data...</div>}>
        {(slot) => (
          <>
            <div>Lazy data loaded!</div>
            {slot.fetching && <div>Fetching in background...</div>}
          </>
        )}
      </WhenVisible>
    </div>
  )
}
