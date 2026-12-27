"use client";
import { cn } from "cn";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSnowflake } from "@fortawesome/free-solid-svg-icons";
import Link from "next/link";
import { supabase } from "@/utils/supabase"; // ◀ 追加
import { useAuth } from "@/app/_hooks/useAuth"; // ◀ 追加
import { usePathname, useRouter } from "next/navigation"; // ◀ 追加

const Header: React.FC = () => {
  // ▼ 追加
  const router = useRouter();
  const pathname = usePathname();
  const { isLoading, session } = useAuth();
  const logout = async () => {
    await supabase.auth.signOut();
    router.replace("/");
  };
  // ▲ 追加

  const quickLinks = [
    { href: "/", label: "ホーム" },
    { href: "/admin/posts", label: "投稿記事編集" },
    { href: "/admin/categories", label: "カテゴリ編集" },
  ];

  const isCurrentLink = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50">
      <div className="border-b border-sky-200 bg-sky-50 py-2 text-sky-900">
        <div
          className={cn(
            "mx-4 max-w-2xl md:mx-auto",
            "flex flex-wrap items-center justify-between gap-2",
            "text-lg font-bold",
          )}
        >
          <div>
            <Link href="/" className="inline-flex items-center">
              <FontAwesomeIcon icon={faSnowflake} className="mr-2 text-sky-500" />
              Damublog
            </Link>
          </div>
          <nav aria-label="メインメニュー" className="flex flex-wrap gap-3">
            {/* ▼ 追加 */}
            {!isLoading &&
              (session ? (
                <button onClick={logout}>Logout</button>
              ) : (
                <Link href="/login">Login</Link>
              ))}
            {/* ▲ 追加 */}
            <Link href="/about">About</Link>
          </nav>
        </div>
      </div>
      <nav
        aria-label="クイックアクセス"
        className="grid grid-cols-3 border-b border-sky-200 bg-white/95 backdrop-blur"
      >
        {quickLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isCurrentLink(link.href) ? "page" : undefined}
            className={cn(
              "border-r border-sky-100 px-2 py-3 text-center text-sm font-bold text-sky-700 last:border-r-0 sm:text-base",
              isCurrentLink(link.href)
                ? "bg-sky-100 shadow-[inset_0_-3px_0_#7dd3fc]"
                : "bg-white transition hover:bg-sky-50",
            )}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
};

export default Header;