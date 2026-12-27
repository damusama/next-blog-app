"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

type Post = {
  id: string;
  title: string;
  content: string;
  coverImageURL: string;
  createdAt: string;
};

const Page: React.FC = () => {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  const fetchPosts = useCallback(async () => {
    try {
      const response = await fetch("/api/posts", { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`${response.status}: ${response.statusText}`);
      }
      setPosts((await response.json()) as Post[]);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? `投稿記事の取得に失敗しました: ${error.message}`
          : "投稿記事の取得に失敗しました",
      );
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchPosts();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [fetchPosts]);

  const deletePost = async (post: Post) => {
    if (!window.confirm(`「${post.title}」を削除しますか？`)) {
      return;
    }

    setDeletingId(post.id);
    try {
      const response = await fetch(`/api/admin/posts/${post.id}`, {
        method: "DELETE",
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error(`${response.status}: ${response.statusText}`);
      }
      await fetchPosts();
    } catch (error) {
      window.alert(
        error instanceof Error
          ? `投稿記事の削除に失敗しました: ${error.message}`
          : "投稿記事の削除に失敗しました",
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <div className="mb-6 space-y-3 sm:flex sm:items-end sm:justify-between sm:space-y-0 sm:gap-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-violet-500">Admin</p>
          <h1 className="mt-1 truncate text-2xl font-bold text-slate-800 sm:text-3xl">
            投稿記事一覧
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={sortOrder}
            onChange={(event) =>
              setSortOrder(event.target.value as "newest" | "oldest")
            }
            aria-label="投稿の並び替え"
            className="rounded-lg border-2 border-sky-300 bg-white px-2 py-2 text-sm font-bold text-sky-900 outline-none"
          >
            <option value="newest">新しい順</option>
            <option value="oldest">古い順</option>
          </select>
          <Link
            href="/admin/posts/new"
            className="whitespace-nowrap rounded-lg border-2 border-sky-700 bg-[linear-gradient(180deg,#ffffff_0%,#ffffff_48%,#d8d8d8_49%,#d8d8d8_100%)] px-3 py-2 text-sm font-bold text-sky-900 shadow-[inset_0_1px_0_rgba(255,255,255,.8),0_2px_0_rgba(82,82,82,.55)] sm:px-5"
          >
            新規作成
          </Link>
        </div>
      </div>

      {errorMessage && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      {posts === null ? (
        <div className="flex items-center gap-2 rounded-2xl border border-white/70 bg-white/80 px-5 py-8 text-slate-500 shadow-sm">
          <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
          投稿記事を読み込み中...
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 px-5 py-10 text-center text-slate-500">
          投稿記事はまだありません。
        </div>
      ) : (
        <ul className="space-y-3">
          {[...posts]
            .sort((a, b) => {
              const aTime = new Date(a.createdAt).getTime();
              const bTime = new Date(b.createdAt).getTime();
              return sortOrder === "newest" ? bTime - aTime : aTime - bTime;
            })
            .map((post) => (
            <li
              key={post.id}
              className="grid grid-cols-[72px_minmax(0,1fr)] items-center gap-3 rounded-xl border border-sky-200 bg-white px-3 py-2.5 shadow-sm sm:grid-cols-[96px_minmax(0,1fr)]"
            >
              <div className="h-16 w-16 overflow-hidden rounded-lg border border-sky-100 bg-sky-50 sm:h-20 sm:w-24">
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
              <div className="min-w-0 sm:grid sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-3">
                <div className="min-w-0">
                  <span className="block truncate text-lg font-bold text-sky-700">
                    {post.title}
                  </span>
                  <span className="mt-1 block h-0.5 w-12 rounded-full bg-sky-300" />
                </div>
                <div className="mt-2 flex w-full items-center justify-end gap-2 sm:mt-0 sm:w-auto">
                  <Link
                    href={`/admin/posts/${post.id}`}
                    className="rounded-lg border-2 border-sky-500 bg-[linear-gradient(180deg,#79d8f6_0%,#79d8f6_48%,#3fbbe1_49%,#3fbbe1_100%)] px-3 py-2 text-sm font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,.85),0_2px_0_rgba(14,116,144,.55)]"
                  >
                    編集
                  </Link>
                  <button
                    type="button"
                    onClick={() => deletePost(post)}
                    disabled={deletingId === post.id}
                    className="rounded-lg border-2 border-rose-500 bg-[linear-gradient(180deg,#fb8fa8_0%,#fb8fa8_48%,#e85e82_49%,#e85e82_100%)] px-3 py-2 text-sm font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,.85),0_2px_0_rgba(159,18,57,.55)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingId === post.id ? "削除中" : "削除"}
                  </button>
                </div>
              </div>
            </li>
            ))}
        </ul>
      )}
    </main>
  );
};

export default Page;
