"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

type Category = {
  id: string;
  name: string;
};

type Post = {
  id: string;
  title: string;
  content: string;
  coverImageURL: string;
  categories: { category: Category }[];
};

const Page: React.FC = () => {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [coverImageURL, setCoverImageURL] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [textColor, setTextColor] = useState("#334155");
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        const [postResponse, categoriesResponse] = await Promise.all([
          fetch(`/api/posts/${id}`, { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
        ]);
        if (!postResponse.ok || !categoriesResponse.ok) {
          throw new Error("投稿記事またはカテゴリの取得に失敗しました");
        }

        const postData = (await postResponse.json()) as Post;
        const categoryData = (await categoriesResponse.json()) as Category[];
        if (cancelled) return;

        setPost(postData);
        setTitle(postData.title);
        setContent(postData.content);
        setCoverImageURL(postData.coverImageURL);
        setCategoryIds(postData.categories.map(({ category }) => category.id));
        setCategories(categoryData);
      } catch (error) {
        if (cancelled) return;
        setErrorMessage(
          error instanceof Error ? error.message : "データの取得に失敗しました",
        );
      }
    };

    void fetchData();
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!post || !editorRef.current) return;
    const hasHtmlTag = /<[a-z][^>]*>/i.test(post.content);
    const initialContent = hasHtmlTag
      ? post.content
      : post.content.replace(/\r\n?/g, "\n").replace(/\n/g, "<br>");
    if (editorRef.current.innerHTML !== initialContent) {
      editorRef.current.innerHTML = initialContent;
    }
  }, [post]);

  const applyEditorCommand = (command: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    if (editorRef.current) {
      setContent(editorRef.current.innerHTML);
    }
  };

  const updateEditorContent = () => {
    if (editorRef.current) {
      setContent(editorRef.current.innerHTML);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`「${post?.title ?? "この投稿"}」を削除しますか？`)) {
      return;
    }

    setDeleting(true);
    setErrorMessage("");
    try {
      const response = await fetch(`/api/admin/posts/${id}`, {
        method: "DELETE",
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error(`${response.status}: ${response.statusText}`);
      }
      router.replace("/admin/posts");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? `投稿記事の削除に失敗しました: ${error.message}`
          : "投稿記事の削除に失敗しました",
      );
      setDeleting(false);
    }
  };

  const updatePost = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage("");
    try {
      const response = await fetch(`/api/admin/posts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, coverImageURL, categoryIds }),
      });
      if (!response.ok) {
        throw new Error(`${response.status}: ${response.statusText}`);
      }
      router.push("/admin/posts");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? `投稿記事の更新に失敗しました: ${error.message}`
          : "投稿記事の更新に失敗しました",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!post && !errorMessage) {
    return (
      <main className="flex items-center gap-2 p-6 text-slate-500">
        <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
        読み込み中...
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <div className="mb-6 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-violet-500">Admin</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-800 sm:text-3xl">
            投稿記事を編集
          </h1>
        </div>
      </div>

      {errorMessage && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <form onSubmit={updatePost} className="space-y-5">
        <label className="block">
          <span className="mb-2 block text-sm font-bold text-sky-700">タイトル</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="w-full rounded-xl border border-sky-200 bg-white px-4 py-3 text-slate-800 shadow-sm outline-none focus:border-sky-400"
            required
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-bold text-sky-700">カバー画像URL</span>
          <input
            value={coverImageURL}
            onChange={(event) => setCoverImageURL(event.target.value)}
            className="w-full rounded-xl border border-sky-200 bg-white px-4 py-3 text-slate-800 shadow-sm outline-none focus:border-sky-400"
          />
        </label>

        <fieldset>
          <legend className="mb-2 text-sm font-bold text-sky-700">カテゴリ</legend>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <label
                key={category.id}
                className={`cursor-pointer rounded-lg border px-3 py-2 text-sm font-bold ${
                  categoryIds.includes(category.id)
                    ? "border-sky-400 bg-sky-100 text-sky-800"
                    : "border-slate-200 bg-white text-slate-600"
                }`}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={categoryIds.includes(category.id)}
                  onChange={(event) =>
                    setCategoryIds((current) =>
                      event.target.checked
                        ? [...current, category.id]
                        : current.filter((categoryId) => categoryId !== category.id),
                    )
                  }
                />
                {category.name}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <span className="mb-2 block text-sm font-bold text-sky-700">本文</span>
          <div className="mb-2 flex h-8 items-center gap-3 border-b border-sky-200 pb-1">
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => applyEditorCommand("bold")}
              className="font-bold text-sky-900"
            >
              B
            </button>
            <input
              type="color"
              value={textColor}
              onInput={(event) => {
                const color = event.currentTarget.value;
                setTextColor(color);
                applyEditorCommand("foreColor", color);
              }}
              className="h-6 w-6 cursor-pointer rounded-none bg-transparent p-0"
              aria-label="文字色"
            />
            <div className="flex h-6 items-center gap-2" aria-label="文字サイズ">
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => applyEditorCommand("fontSize", "2")}
                className="h-6 px-1 text-xs leading-6 text-sky-900"
              >
                小
              </button>
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => applyEditorCommand("fontSize", "3")}
                className="h-6 px-1 text-sm leading-6 text-sky-900"
              >
                中
              </button>
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => applyEditorCommand("fontSize", "5")}
                className="h-6 px-1 text-base leading-6 text-sky-900"
              >
                大
              </button>
            </div>
          </div>
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-multiline="true"
            onInput={updateEditorContent}
            className="min-h-72 max-h-[70vh] overflow-y-auto rounded-xl border border-sky-200 bg-white px-4 py-3 leading-7 text-slate-800 shadow-sm outline-none focus:border-sky-400"
          />
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting || submitting}
            className="rounded-lg border-2 border-rose-500 bg-[linear-gradient(180deg,#fb8fa8_0%,#fb8fa8_48%,#e85e82_49%,#e85e82_100%)] px-5 py-2 font-bold text-white shadow-sm disabled:opacity-50"
          >
            {deleting ? "削除中..." : "削除"}
          </button>
          <button
            type="submit"
            disabled={submitting || deleting}
            className="rounded-lg border-2 border-sky-500 bg-[linear-gradient(180deg,#79d8f6_0%,#79d8f6_48%,#3fbbe1_49%,#3fbbe1_100%)] px-5 py-2 font-bold text-white shadow-sm disabled:opacity-50"
          >
            {submitting ? "更新中..." : "更新"}
          </button>
        </div>
      </form>
    </main>
  );
};

export default Page;
