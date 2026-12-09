-- Lets a signed-in user delete their own account. All user rows are removed via
-- "on delete cascade" (profiles, relationships, user_questions, reflections, feedback).
-- security definer is required to delete from auth.users; the function only ever
-- touches the caller's own row (auth.uid()), so no service_role key is needed.

create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;
  delete from auth.users where id = uid;
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
