export const MAX_POST_TAGS = 5;

/** 입력한 태그 문자열을 다듬는다. 앞의 #은 떼고 공백은 자른다. */
export function normalizeTag(input: string): string {
  return input.trim().replace(/^#/, "");
}

/**
 * 태그를 하나 추가한 새 목록을 돌려준다.
 * 비었거나 이미 있거나 5개를 넘으면 목록을 그대로 돌려준다.
 */
export function addTag(tags: string[], input: string): string[] {
  const tag = normalizeTag(input);
  if (!tag || tags.includes(tag) || tags.length >= MAX_POST_TAGS) return tags;
  return [...tags, tag];
}
