import { type FormEvent } from 'react';
import { NavLink, Outlet, ScrollRestoration, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { EvidencePreviewProvider } from '@/components/EvidencePreview';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const navItems = [
  { to: '/knowledge', label: '設計ナレッジ' },
  { to: '/projects', label: '案件ライブラリ' },
  { to: '/search', label: '横断検索' },
];

/** 共通レイアウト：3入口（設計ナレッジ｜案件ライブラリ｜横断検索）と架空データ表示を常設 */
export function Layout() {
  const navigate = useNavigate();
  const onSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get('q')?.toString().trim() ?? '';
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };
  return (
    <EvidencePreviewProvider>
    <div className="flex min-h-svh flex-col">
      <header className="bg-background/95 supports-[backdrop-filter]:bg-background/80 sticky top-0 z-40 border-b backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1360px] items-center gap-6 px-6">
          <span className="text-[15px] font-bold tracking-tight">設計ノウハウ活用</span>
          <nav aria-label="主要ナビゲーション" className="flex h-full items-stretch gap-1">
            {navItems.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  cn(
                    'text-muted-foreground hover:text-foreground relative flex items-center px-3 text-sm font-medium transition-colors',
                    isActive && 'text-foreground after:bg-primary after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full',
                  )
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex-1" />
          <form role="search" onSubmit={onSearch} className="relative w-72 max-md:hidden">
            <label htmlFor="global-search" className="sr-only">
              横断検索
            </label>
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" aria-hidden="true" />
            <Input id="global-search" name="q" type="search" placeholder="現象・課題・条件で検索（例：曲げ割れ）" className="h-8 pl-8" />
          </form>
          <Badge variant="caution" title="表示している案件・教材・指針はすべて架空のデモデータです">
            DEMO・架空データ
          </Badge>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1360px] flex-1 px-6 py-6">
        <Outlet />
      </main>
      <footer className="text-muted-foreground mx-auto w-full max-w-[1360px] border-t px-6 py-4 text-xs">
        本デモの案件・資料・教材・設計指針はすべて架空の説明用データであり、実在の設計・実測・社内基準ではありません。AIは使用していません。
      </footer>
      <ScrollRestoration />
    </div>
    </EvidencePreviewProvider>
  );
}
