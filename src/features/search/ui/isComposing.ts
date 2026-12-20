/** 한글 조합을 끝내는 Enter는 검색으로 보지 않는다. */
export function isComposing(event: KeyboardEvent) {
  return event.isComposing || event.keyCode === 229;
}
