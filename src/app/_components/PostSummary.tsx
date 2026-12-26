"use client";
import Link from "next/link";
import type { Post } from "@/app/_types/Post";
import DOMPurify from "isomorphic-dompurify";

type Props = {
  post: Post;
};

const PostSummary: React.FC<Props> = (props) => {
  const { post } = props;
  const safeHTML = DOMPurify.sanitize(post.content, {
    ALLOWED_TAGS: ["b", "strong", "i", "em", "u", "br"],
  });

  return (
    <div className="border border-slate-400 p-3">
      {/* 投稿日・カテゴリの表示 (前回の宿題の実装。各自のままで OK) */}
      <Link href={`/posts/${post.id}`}>
        <div className="mb-1 text-lg font-semibold">{post.title}</div>
        {post.categories.length > 0 && (
          <div className="mb-1 text-sm text-slate-600">
            {post.categories.map(({ category }) => category.name).join(", ")}
          </div>
        )}
        <div
          className="line-clamp-3"
          dangerouslySetInnerHTML={{ __html: safeHTML }}
        />
      </Link>
    </div>
  );
};

export default PostSummary;