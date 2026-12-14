import { InfiniteScrollRef } from "@inertiajs/core";
import { InfiniteScroll } from "@inertiajs/solid";
import { createSignal, For } from "solid-js";
import UserCard, { User } from "./UserCard";

export default (props: { users: { data: User[] } }) => {
  let infRef: InfiniteScrollRef | undefined;
  const [hasPrevious, setHasMoreBefore] = createSignal(false);
  const [hasNext, setHasMoreAfter] = createSignal(false);

  const updateStates = () => {
    setHasMoreBefore(infRef?.hasPrevious() || false);
    setHasMoreAfter(infRef?.hasNext() || false);
  };

  const fetchNext = () => infRef?.fetchNext({ onFinish: updateStates });
  const fetchPrevious = () => infRef?.fetchPrevious({ onFinish: updateStates });

  return (
    <div>
      <h1>Programmatic Ref Test</h1>

      <div style={{ "margin-bottom": "20px" }}>
        <p>Has more previous items: {hasPrevious().toString()}</p>
        <p>Has more next items: {hasNext().toString()}</p>

        <div style={{ display: "flex", gap: "10px", margin: "10px 0" }}>
          <button onClick={fetchPrevious}>Load Previous (Ref)</button>
          <button onClick={fetchNext}>Load Next (Ref)</button>
        </div>
      </div>

      <InfiniteScroll
        ref={(scroll) => {
          infRef = scroll;
          updateStates();
        }}
        data="users"
        style={{ display: "grid", gap: "20px" }}
        manual
        loading={() => (
          <div style={{ "text-align": "center", padding: "20px" }}>
            Loading...
          </div>
        )}
      >
        <For each={props.users.data} keyed={(user) => user.id}>
          {(user) => <UserCard user={user()} />}
        </For>
      </InfiniteScroll>

      <p>Total items on page: {props.users.data.length}</p>
    </div>
  );
};
