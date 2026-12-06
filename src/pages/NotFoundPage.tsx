import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="empty-state" role="alert">
      <h1>ページが見つかりません</h1>
      <p>指定されたURLに対応する画面はありません。</p>
      <p>
        <Link to="/projects">案件ライブラリへ</Link>　／　<Link to="/knowledge">設計ナレッジへ</Link>　／　<Link to="/search">横断検索へ</Link>
      </p>
    </section>
  );
}
