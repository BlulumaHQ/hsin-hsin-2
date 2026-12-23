import type { AnchorHTMLAttributes } from "react";
/** Link to a page that isn't built yet: looks and focuses like a link, doesn't navigate. */
export function FakeLink(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a href="#" {...props} onClick={(e) => e.preventDefault()} />;
}
