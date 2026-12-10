export type Profile = {
  id: string;
  username: string;
  display_name: string;
  bio: string;
  avatar_url: string | null;
};

export type Post = {
  id: string;
  author_id: string;
  title: string;
  subtitle: string;
  slug: string | null;
  content: string;
  settings: Record<string, unknown>;
  status: 'draft' | 'published' | 'unlisted';
  tags: string[];
  word_count: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
};
