"use client";
import Link from "next/link";
import type { Post } from "@/app/_types/Post";
import DOMPurify from "isomorphic-dompurify";

type Props = {
  post: Post;
};

const PostSummary: React.FC<Props> = (props) => {
  const { post } = props;
  const contentWithLineBreaks = post.content.replace(/\r\n?/g, "\n").replace(/\n/g, "<br />");
  const safeHTML = DOMPurify.sanitize(contentWithLineBreaks, {
    ALLOWED_TAGS: ["b", "strong", "i", "em", "u", "br"],
  });

  return (
    <Link
      href={`/posts/${post.id}`}
      className="block rounded-xl border border-sky-200 bg-white px-4 py-3 shadow-sm transition hover:border-sky-300 hover:shadow-md"
    >
      <div className="truncate text-lg font-bold text-sky-700">{post.title}</div>
      <span className="mt-1 block h-0.5 w-12 rounded-full bg-sky-300" />
      {post.categories.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {post.categories.map(({ category }) => (
            <span
              key={category.id}
              className="rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-700"
            >
              {category.name}
            </span>
          ))}
        </div>
      )}
      <div className="mt-3 grid grid-cols-[96px_minmax(0,1fr)] gap-3 sm:grid-cols-[120px_minmax(0,1fr)]">
        <div className="h-20 w-24 overflow-hidden rounded-lg border border-sky-100 bg-sky-50 sm:h-24 sm:w-28">
          {post.coverImageURL ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.coverImageURL}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-sky-300">
              No image
            </div>
          )}
        </div>
        <div
          className="line-clamp-4 text-left text-sm leading-6 text-slate-600"
          dangerouslySetInnerHTML={{ __html: safeHTML }}
        />
      </div>
      <div className="mt-3 flex justify-end">
        <span className="inline-flex rounded-lg border-2 border-sky-500 bg-[linear-gradient(180deg,#79d8f6_0%,#79d8f6_48%,#3fbbe1_49%,#3fbbe1_100%)] px-4 py-1.5 text-sm font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,.85),0_2px_0_rgba(14,116,144,.55)]">
          投稿を見る
        </span>
      </div>
    </Link>
  );
};

export default PostSummary;