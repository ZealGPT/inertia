import { InfiniteScroll } from "@inertiajs/solid";
import { For } from "solid-js";
import UserCard, { User } from "./UserCard";

export default (props: { users: { data: User[] } }) => {
  return (
    <InfiniteScroll
      data="users"
      style={{ display: "grid", gap: "20px" }}
      manual
      previous={(slot) => (
        <>
          <p>Has more previous items: {slot.hasMore.toString()}</p>
          <button onClick={slot.fetch}>
            {slot.loading ? "Loading previous items..." : "Load previous items"}
          </button>
        </>
      )}
      next={(slot) => (
        <>
          <p>Has more next items: {slot.hasMore.toString()}</p>
          <button onClick={slot.fetch}>
            {slot.loading ? "Loading next items..." : "Load next items"}
          </button>
        </>
      )}
    >
      <For each={props.users.data} keyed={(user) => user.id}>
        {(user) => <UserCard user={user()} />}
      </For>
    </InfiniteScroll>
  );
};
