import data from './stories.json';

export interface StoryBlock {
  h?: string;
  p?: string[];
  list?: string[];
  table?: { head: string[]; rows: string[][] };
}
export interface Story {
  slug: string;
  tag: string;
  /** 관련 리그 페이지 주소 (없으면 빈 문자열) */
  league: string;
  title: string;
  desc: string;
  body: StoryBlock[];
  /** 운영자가 직접 쓰는 한마디 (없으면 표시하지 않음) */
  note?: string;
}

export const STORIES = data as Story[];
export const storyByRoute = (route: string) => STORIES.find((s) => `stories/${s.slug}` === route);
