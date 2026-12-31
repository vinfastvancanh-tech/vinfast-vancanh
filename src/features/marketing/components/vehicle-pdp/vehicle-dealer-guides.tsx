import Link from "next/link";
import { DEALER_GUIDE_SLUGS } from "@/features/marketing/lib/dealer-guides";

export { DEALER_GUIDE_SLUGS };

type GuideLink = { slug: string; title: string };

export function VehicleDealerGuides({ posts }: { posts: GuideLink[] }) {
  const titles = new Map(posts.map(({ slug, title }) => [slug, title.trim()]));
  const slugs = DEALER_GUIDE_SLUGS.filter((slug) => titles.get(slug));
  if (!slugs.length) return null;

  return (
    <nav aria-label="Tin tức VinFast Vân Canh" className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <ul className="grid gap-4 md:grid-cols-3">
        {slugs.map((slug) => (
          <li key={slug}>
            <Link
              href={`/tin-tuc/${slug}`}
              prefetch={false}
              className="block py-2 font-semibold text-primary underline underline-offset-2"
            >
              {titles.get(slug)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
