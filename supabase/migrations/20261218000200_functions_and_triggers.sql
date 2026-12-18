-- AFFLATUS functions and triggers: automatic profiles, visibility helpers,
-- follow-request acceptance, notifications and conversation timestamps.
-- Every SECURITY DEFINER function pins search_path to '' and uses qualified names.

-- ---------------------------------------------------------------------------
-- Automatic profile creation for new Supabase Auth users
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_fallback text := 'user_' || substr(replace(new.id::text, '-', ''), 1, 12);
  v_username text := left(
    regexp_replace(lower(coalesce(new.raw_user_meta_data ->> 'username', '')), '[^a-z0-9_]', '', 'g'),
    30
  );
  v_display_name text := left(nullif(btrim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), ''), 80);
begin
  -- Sign-up metadata is user-controlled: only username and display name are read,
  -- both are sanitized, and privacy settings always start from safe defaults.
  if v_username !~ '^[a-z0-9_]{3,30}$' then
    v_username := v_fallback;
  end if;

  begin
    insert into public.profiles (id, username, display_name)
    values (new.id, v_username, v_display_name);
  exception when unique_violation then
    insert into public.profiles (id, username, display_name)
    values (new.id, v_fallback, v_display_name);
  end;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Visibility helpers used by RLS policies. They only answer questions about
-- the current user (auth.uid()), so they cannot be used to probe other users.
-- ---------------------------------------------------------------------------
create or replace function public.viewer_follows(p_owner uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.follows f
    where f.follower_id = (select auth.uid())
      and f.following_id = p_owner
  );
$$;

create or replace function public.can_view_profile_content(p_owner uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(p_owner = (select auth.uid()), false)
    or exists (select 1 from public.profiles p where p.id = p_owner and not p.is_private)
    or public.viewer_follows(p_owner);
$$;

create or replace function public.can_view_post(p_post_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select case
      when p.author_id = (select auth.uid()) then true
      when p.visibility = 'private' then false
      when p.visibility = 'followers' then public.viewer_follows(p.author_id)
      else public.can_view_profile_content(p.author_id)
    end
    from public.posts p
    where p.id = p_post_id
  ), false);
$$;

-- ---------------------------------------------------------------------------
-- Follow requests: only the target account can accept, and acceptance is atomic.
-- Declining or cancelling is a normal DELETE allowed by RLS to either party.
-- ---------------------------------------------------------------------------
create or replace function public.accept_follow_request(p_requester uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_target uuid := (select auth.uid());
begin
  if v_target is null then
    raise exception 'Not authenticated' using errcode = '28000';
  end if;

  delete from public.follow_requests
  where requester_id = p_requester
    and target_id = v_target;

  if not found then
    raise exception 'No pending follow request from this user' using errcode = 'P0002';
  end if;

  insert into public.follows (follower_id, following_id)
  values (p_requester, v_target)
  on conflict do nothing;

  insert into public.notifications (recipient_id, actor_id, type)
  values (p_requester, v_target, 'follow_accepted');
end;
$$;

-- ---------------------------------------------------------------------------
-- Notification triggers
-- ---------------------------------------------------------------------------
create or replace function public.notify_on_like()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (recipient_id, actor_id, type, post_id)
  select p.author_id, new.user_id, 'like', new.post_id
  from public.posts p
  where p.id = new.post_id
    and p.author_id <> new.user_id;
  return new;
end;
$$;

create trigger likes_notify
  after insert on public.likes
  for each row execute function public.notify_on_like();

create or replace function public.notify_on_comment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (recipient_id, actor_id, type, post_id, comment_id)
  select p.author_id, new.author_id, 'comment', new.post_id, new.id
  from public.posts p
  where p.id = new.post_id
    and p.author_id <> new.author_id;
  return new;
end;
$$;

create trigger comments_notify
  after insert on public.comments
  for each row execute function public.notify_on_comment();

create or replace function public.notify_on_follow()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- RLS only allows direct follows of public accounts, so a follow of a private
  -- account comes from accept_follow_request(). The target just accepted it and
  -- already got a 'follow_request' notification, so a 'follow' one is redundant.
  insert into public.notifications (recipient_id, actor_id, type)
  select new.following_id, new.follower_id, 'follow'
  from public.profiles p
  where p.id = new.following_id
    and not p.is_private;
  return new;
end;
$$;

create trigger follows_notify
  after insert on public.follows
  for each row execute function public.notify_on_follow();

create or replace function public.notify_on_follow_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (recipient_id, actor_id, type)
  values (new.target_id, new.requester_id, 'follow_request');
  return new;
end;
$$;

create trigger follow_requests_notify
  after insert on public.follow_requests
  for each row execute function public.notify_on_follow_request();

-- ---------------------------------------------------------------------------
-- Keep conversation ordering current when a message is sent
-- ---------------------------------------------------------------------------
create or replace function public.touch_conversation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.conversations
  set last_message_at = new.created_at
  where id = new.conversation_id;
  return new;
end;
$$;

create trigger messages_touch_conversation
  after insert on public.messages
  for each row execute function public.touch_conversation();

-- ---------------------------------------------------------------------------
-- Function privileges. Supabase grants EXECUTE on new public functions to
-- anon/authenticated by default, so internal functions are revoked explicitly.
-- ---------------------------------------------------------------------------
revoke execute on function public.set_updated_at() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.notify_on_like() from public, anon, authenticated;
revoke execute on function public.notify_on_comment() from public, anon, authenticated;
revoke execute on function public.notify_on_follow() from public, anon, authenticated;
revoke execute on function public.notify_on_follow_request() from public, anon, authenticated;
revoke execute on function public.touch_conversation() from public, anon, authenticated;

revoke execute on function public.accept_follow_request(uuid) from public, anon;
grant execute on function public.accept_follow_request(uuid) to authenticated;

-- Policies evaluate these as the calling role, so both roles need EXECUTE.
-- Reset first so only the explicit grants below apply.
revoke execute on function public.viewer_follows(uuid) from public, anon, authenticated;
revoke execute on function public.can_view_profile_content(uuid) from public, anon, authenticated;
revoke execute on function public.can_view_post(uuid) from public, anon, authenticated;

grant execute on function public.viewer_follows(uuid) to anon, authenticated;
grant execute on function public.can_view_profile_content(uuid) to anon, authenticated;
grant execute on function public.can_view_post(uuid) to anon, authenticated;
