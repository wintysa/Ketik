import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import type { Post, Profile } from '@/lib/types';

const clean = (u: string) => decodeURIComponent(u).replace(/^@/, '').toLowerCase();

export const getProfile = cache(async (username: string): Promise<Profile | null> => {
  const supabase = await createClient();
  const { data } = await supabase.from('profiles').select('*').eq('username', clean(username)).maybeSingle();
  return (data as Profile) ?? null;
});

export const getPost = cache(async (username: string, slug: string) => {
  const profile = await getProfile(username);
  if (!profile) return null;
  const supabase = await createClient();
  const { data } = await supabase.from('posts').select('*').eq('author_id', profile.id).eq('slug', decodeURIComponent(slug)).maybeSingle();
  if (!data) return null;
  const { data: { user } } = await supabase.auth.getUser();
  return { profile, post: data as Post, isOwner: user?.id === profile.id };
});
