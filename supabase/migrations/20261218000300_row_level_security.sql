-- AFFLATUS Row Level Security. RLS is enabled on every table; anything without
-- a matching policy is denied. (select auth.uid()) is used so it is evaluated once per query.

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.likes enable row level security;
alter table public.saved_posts enable row level security;
alter table public.boards enable row level security;
alter table public.board_posts enable row level security;
alter table public.follows enable row level security;
alter table public.follow_requests enable row level security;
alter table public.comments enable row level security;
alter table public.notifications enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

-- ---------------------------------------------------------------------------
-- Table privileges. Automatic API access to new tables is disabled, so every
-- privilege is granted explicitly and matches the policies below. RLS still
-- filters every row; these grants only decide which operations can be attempted.
-- Inserts and updates are limited to client-writable columns, so ids,
-- timestamps and other server-managed columns always come from defaults or triggers.
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

revoke all on table
  public.profiles, public.posts, public.likes, public.saved_posts,
  public.boards, public.board_posts, public.follows, public.follow_requests,
  public.comments, public.notifications, public.conversations, public.messages
from public, anon, authenticated;

grant select on public.profiles to anon, authenticated;
grant update (username, display_name, bio, avatar_path, is_private) on public.profiles to authenticated;

grant select on public.posts to anon, authenticated;
grant insert (author_id, title, description, image_path, tags, visibility) on public.posts to authenticated;
grant update (title, description, image_path, tags, visibility) on public.posts to authenticated;
grant delete on public.posts to authenticated;

grant select on public.likes to anon, authenticated;
grant insert (user_id, post_id) on public.likes to authenticated;
grant delete on public.likes to authenticated;

grant select on public.saved_posts to authenticated;
grant insert (user_id, post_id) on public.saved_posts to authenticated;
grant delete on public.saved_posts to authenticated;

grant select on public.boards to anon, authenticated;
grant insert (owner_id, name, description, is_private) on public.boards to authenticated;
grant update (name, description, is_private) on public.boards to authenticated;
grant delete on public.boards to authenticated;

grant select on public.board_posts to anon, authenticated;
grant insert (board_id, post_id) on public.board_posts to authenticated;
grant delete on public.board_posts to authenticated;

grant select on public.follows to anon, authenticated;
grant insert (follower_id, following_id) on public.follows to authenticated;
grant delete on public.follows to authenticated;

grant select on public.follow_requests to authenticated;
grant insert (requester_id, target_id) on public.follow_requests to authenticated;
grant delete on public.follow_requests to authenticated;

-- Comment UPDATE is granted on body only, further down with the comment policies.
grant select on public.comments to anon, authenticated;
grant insert (post_id, author_id, body) on public.comments to authenticated;
grant delete on public.comments to authenticated;

-- Notifications are created only by SECURITY DEFINER triggers/functions.
-- UPDATE is granted on read_at only, further down.
grant select on public.notifications to authenticated;
grant delete on public.notifications to authenticated;

grant select on public.conversations to authenticated;
grant insert (participant_one, participant_two) on public.conversations to authenticated;

-- Message UPDATE is granted on read_at only, further down.
grant select on public.messages to authenticated;
grant insert (conversation_id, sender_id, body) on public.messages to authenticated;
grant delete on public.messages to authenticated;

-- ---------------------------------------------------------------------------
-- Profiles: basic identity is public (so private accounts can still be found
-- and requested); content visibility is enforced on posts, boards, etc.
-- Rows are created by public.handle_new_user() and removed with the auth user.
-- ---------------------------------------------------------------------------
create policy "Profiles are viewable by everyone"
  on public.profiles for select
  to anon, authenticated
  using (true);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Posts: public posts follow the author's account privacy; followers-only
-- posts need an accepted follow; private posts are author-only.
-- ---------------------------------------------------------------------------
create policy "Posts are viewable according to visibility"
  on public.posts for select
  to anon, authenticated
  using (
    author_id = (select auth.uid())
    or (visibility = 'public' and public.can_view_profile_content(author_id))
    or (visibility = 'followers' and public.viewer_follows(author_id))
  );

create policy "Users can create their own posts"
  on public.posts for insert
  to authenticated
  with check (author_id = (select auth.uid()));

create policy "Users can update their own posts"
  on public.posts for update
  to authenticated
  using (author_id = (select auth.uid()))
  with check (author_id = (select auth.uid()));

create policy "Users can delete their own posts"
  on public.posts for delete
  to authenticated
  using (author_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Likes: visible to anyone who can see the post
-- ---------------------------------------------------------------------------
create policy "Likes are viewable on visible posts"
  on public.likes for select
  to anon, authenticated
  using (public.can_view_post(post_id));

create policy "Users can like visible posts"
  on public.likes for insert
  to authenticated
  with check (user_id = (select auth.uid()) and public.can_view_post(post_id));

create policy "Users can remove their own likes"
  on public.likes for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Saved posts: private to the user who saved them
-- ---------------------------------------------------------------------------
create policy "Users can view their own saved posts"
  on public.saved_posts for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "Users can save visible posts"
  on public.saved_posts for insert
  to authenticated
  with check (user_id = (select auth.uid()) and public.can_view_post(post_id));

create policy "Users can unsave their own saved posts"
  on public.saved_posts for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Boards and board posts
-- ---------------------------------------------------------------------------
create policy "Boards are viewable according to privacy"
  on public.boards for select
  to anon, authenticated
  using (
    owner_id = (select auth.uid())
    or (not is_private and public.can_view_profile_content(owner_id))
  );

create policy "Users can create their own boards"
  on public.boards for insert
  to authenticated
  with check (owner_id = (select auth.uid()));

create policy "Users can update their own boards"
  on public.boards for update
  to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "Users can delete their own boards"
  on public.boards for delete
  to authenticated
  using (owner_id = (select auth.uid()));

-- The boards subquery is itself filtered by the boards SELECT policy above.
create policy "Board posts are viewable when board and post are visible"
  on public.board_posts for select
  to anon, authenticated
  using (
    exists (select 1 from public.boards b where b.id = board_id)
    and public.can_view_post(post_id)
  );

create policy "Users can add visible posts to their own boards"
  on public.board_posts for insert
  to authenticated
  with check (
    exists (
      select 1 from public.boards b
      where b.id = board_id and b.owner_id = (select auth.uid())
    )
    and public.can_view_post(post_id)
  );

create policy "Users can remove posts from their own boards"
  on public.board_posts for delete
  to authenticated
  using (
    exists (
      select 1 from public.boards b
      where b.id = board_id and b.owner_id = (select auth.uid())
    )
  );

-- ---------------------------------------------------------------------------
-- Follows: direct follows are only allowed for public accounts. Private
-- accounts must go through follow_requests + accept_follow_request().
-- ---------------------------------------------------------------------------
create policy "Follows are viewable by participants or when the account is visible"
  on public.follows for select
  to anon, authenticated
  using (
    (select auth.uid()) in (follower_id, following_id)
    or public.can_view_profile_content(following_id)
  );

create policy "Users can follow public accounts"
  on public.follows for insert
  to authenticated
  with check (
    follower_id = (select auth.uid())
    and exists (
      select 1 from public.profiles p
      where p.id = following_id and not p.is_private
    )
  );

create policy "Users can unfollow or remove followers"
  on public.follows for delete
  to authenticated
  using ((select auth.uid()) in (follower_id, following_id));

-- ---------------------------------------------------------------------------
-- Follow requests
-- ---------------------------------------------------------------------------
create policy "Follow requests are viewable by requester and target"
  on public.follow_requests for select
  to authenticated
  using ((select auth.uid()) in (requester_id, target_id));

create policy "Users can request to follow private accounts"
  on public.follow_requests for insert
  to authenticated
  with check (
    requester_id = (select auth.uid())
    and exists (
      select 1 from public.profiles p
      where p.id = target_id and p.is_private
    )
    and not public.viewer_follows(target_id)
  );

create policy "Requester can cancel and target can decline follow requests"
  on public.follow_requests for delete
  to authenticated
  using ((select auth.uid()) in (requester_id, target_id));

-- ---------------------------------------------------------------------------
-- Comments: readable and writable on visible posts. Authors edit only the
-- body; authors or the post owner may delete.
-- ---------------------------------------------------------------------------
create policy "Comments are viewable on visible posts"
  on public.comments for select
  to anon, authenticated
  using (public.can_view_post(post_id));

create policy "Users can comment on visible posts"
  on public.comments for insert
  to authenticated
  with check (author_id = (select auth.uid()) and public.can_view_post(post_id));

create policy "Users can edit their own comments"
  on public.comments for update
  to authenticated
  using (author_id = (select auth.uid()))
  with check (author_id = (select auth.uid()));

create policy "Comment authors and post owners can delete comments"
  on public.comments for delete
  to authenticated
  using (
    author_id = (select auth.uid())
    or exists (
      select 1 from public.posts p
      where p.id = post_id and p.author_id = (select auth.uid())
    )
  );

revoke update on public.comments from anon, authenticated;
grant update (body) on public.comments to authenticated;

-- ---------------------------------------------------------------------------
-- Notifications: recipients can read, mark read and delete. No client inserts.
-- ---------------------------------------------------------------------------
create policy "Users can view their own notifications"
  on public.notifications for select
  to authenticated
  using (recipient_id = (select auth.uid()));

create policy "Users can mark their own notifications read"
  on public.notifications for update
  to authenticated
  using (recipient_id = (select auth.uid()))
  with check (recipient_id = (select auth.uid()));

create policy "Users can delete their own notifications"
  on public.notifications for delete
  to authenticated
  using (recipient_id = (select auth.uid()));

revoke insert, update on public.notifications from anon, authenticated;
grant update (read_at) on public.notifications to authenticated;

-- ---------------------------------------------------------------------------
-- Conversations and messages: only the two participants can ever read them.
-- ---------------------------------------------------------------------------
create policy "Participants can view their conversations"
  on public.conversations for select
  to authenticated
  using ((select auth.uid()) in (participant_one, participant_two));

create policy "Users can start conversations they participate in"
  on public.conversations for insert
  to authenticated
  with check ((select auth.uid()) in (participant_one, participant_two));

revoke update, delete on public.conversations from anon, authenticated;

create policy "Participants can read messages"
  on public.messages for select
  to authenticated
  using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (select auth.uid()) in (c.participant_one, c.participant_two)
    )
  );

create policy "Participants can send messages as themselves"
  on public.messages for insert
  to authenticated
  with check (
    sender_id = (select auth.uid())
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (select auth.uid()) in (c.participant_one, c.participant_two)
    )
  );

create policy "Recipients can mark messages read"
  on public.messages for update
  to authenticated
  using (
    sender_id <> (select auth.uid())
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (select auth.uid()) in (c.participant_one, c.participant_two)
    )
  )
  with check (
    sender_id <> (select auth.uid())
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (select auth.uid()) in (c.participant_one, c.participant_two)
    )
  );

create policy "Senders can delete their own messages"
  on public.messages for delete
  to authenticated
  using (sender_id = (select auth.uid()));

revoke update on public.messages from anon, authenticated;
grant update (read_at) on public.messages to authenticated;
