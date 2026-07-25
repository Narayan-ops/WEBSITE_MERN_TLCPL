import { useEffect, useState } from "react";
import { api } from "../api/client";
import { mergePageContent } from "../data/pageContent";

export function usePageContent(key) {
  const [content, setContent] = useState(() => mergePageContent(key));
  useEffect(() => {
    api
      .get(`/public/page-content/${key}`)
      .then((data) => setContent(mergePageContent(key, data.content)))
      .catch(() => {});
  }, [key]);
  return content;
}
