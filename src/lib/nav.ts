// Where a path sits in the site, shared by the build and the browser (page transitions).

/** The section a path belongs to: its first segment, e.g. `/blogs/a-post/` is `/blogs/`. */
export function sectionOf(path: string) {
  const first = path.split(/[/?#]/).filter(Boolean)[0];
  return first ? `/${first}/` : '/';
}
