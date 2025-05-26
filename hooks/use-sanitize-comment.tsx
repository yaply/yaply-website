import DOMPurify from "dompurify";

// This function should only run on the client
export function sanitizeComment(rawHtml: string): string {
  if (typeof window === 'undefined') return ""; // SSR safety

  const purify = DOMPurify(window);

  const replaced = rawHtml.replace(/\/u\//g, `${process.env.NEXT_PUBLIC_LANDING_PAGE_URL}/user/`);

  return purify.sanitize(replaced, {
    ALLOWED_TAGS: ["a"],
    ALLOWED_ATTR: ["href", "target", "rel", "class"],
    FORBID_TAGS: ["style", "script"],
    ADD_ATTR: ["rel"],
  });
}