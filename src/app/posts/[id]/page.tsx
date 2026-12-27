"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import Image from "next/image";
import DOMPurify from "isomorphic-dompurify";

import type { Post } from "@/app/_types/Post";

const Page: React.FC = () => {
  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const { id } = useParams() as { id: string };

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await fetch(`/api/posts/${id}`, {
          method: "GET",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("データの取得に失敗しました");
        }

        setPost((await response.json()) as Post);
      } catch (error) {
        setFetchError(
          error instanceof Error ? error.message : "予期せぬエラーが発生しました",
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  if (fetchError) {
    return <div>{fetchError}</div>;
  }

  if (isLoading) {
    return (
      <div className="text-gray-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  if (!post) {
    return <div>指定idの投稿の取得に失敗しました。</div>;
  }

  const contentWithLineBreaks = post.content.replace(/\r\n?/g, "\n").replace(/\n/g, "<br />");
  const safeHTML = DOMPurify.sanitize(contentWithLineBreaks, {
    ALLOWED_TAGS: ["b", "strong", "i", "em", "u", "br"],
  });

  return (
    <main>
      <div className="space-y-2">
        <div className="mb-2 text-2xl font-bold">{post.title}</div>
        {post.categories.length > 0 && (
          <div className="text-sm text-slate-600">
            {post.categories.map(({ category }) => category.name).join(", ")}
          </div>
        )}
        {post.coverImageURL && (
          <div className="relative h-64 w-full">
            <Image
              src={post.coverImageURL}
              alt="Example Image"
              fill
              sizes="(max-width: 768px) 100vw, 672px"
              preload
              className="rounded-xl object-cover"
            />
          </div>
        )}
        <div dangerouslySetInnerHTML={{ __html: safeHTML }} />
      </div>
    </main>
  );
};

export default Page;
