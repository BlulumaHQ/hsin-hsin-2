import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/components/home";
import { homeHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => homeHead("HSIN HSIN 欣欣企業 | Vancouver Family Enterprise since 1995"),
  component: Home,
});
