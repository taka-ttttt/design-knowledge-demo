import { type FormEvent } from 'react';
import { NavLink, Outlet, ScrollRestoration, useNavigate } from 'react-router-dom';

/** 共通レイアウト：3入口（設計ナレッジ｜案件ライブラリ｜横断検索）と架空データ表示を常設 */
export function Layout() {
  const navigate = useNavigate();
  const onSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get('q')?.toString().trim() ?? '';
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };
  return (
    <>
      <header className="app-header">
        <span className="app-brand">設計ノウハウ活用</span>
        <nav className="app-nav" aria-label="主要ナビゲーション">
          <NavLink to="/knowledge">設計ナレッジ</NavLink>
          <NavLink to="/projects">案件ライブラリ</NavLink>
          <NavLink to="/search">横断検索</NavLink>
        </nav>
        <span className="app-header-spacer" />
        <form className="app-search" role="search" onSubmit={onSearch}>
          <label htmlFor="global-search" className="visually-hidden">横断検索</label>
          <input id="global-search" name="q" type="search" placeholder="現象・課題・条件で検索（例：曲げ割れ）" />
        </form>
        <span className="demo-badge" title="表示している案件・教材・指針はすべて架空のデモデータです">DEMO・架空データ</span>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
      <footer className="app-footer">
        本デモの案件・資料・教材・設計指針はすべて架空の説明用データであり、実在の設計・実測・社内基準ではありません。AIは使用していません。
      </footer>
      <ScrollRestoration />
    </>
  );
}
