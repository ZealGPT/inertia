import { router } from '@inertiajs/solid'

const MemoChild = (props: { prefix: string; item: { label: string } }) => {
  let renderCount = 0

  renderCount++

  return (
    <div>
      <div id={`${props.prefix}-render-count`}>Render count: {renderCount}</div>
      <div id={`${props.prefix}-value`}>Value: {props.item.label}</div>
    </div>
  )
}

export default (props: {
  user: { name: string }
  other: { label: string }
  profile: { name: string; avatar: { label: string } }
}) => {
  return (
    <div>
      <h1>replaceProp Identity Test</h1>
      <div id="current-value">Current value: {props.user.name}</div>
      <div id="profile-name">Profile name: {props.profile.name}</div>

      <MemoChild prefix="memo" item={props.other} />
      <MemoChild prefix="avatar" item={props.profile.avatar} />

      <button onClick={() => router.replaceProp('user.name', 'Jane Smith')}>Replace user.name</button>
      <button onClick={() => router.replaceProp('profile.name', 'Jane Smith')}>Replace profile.name</button>
    </div>
  )
}
