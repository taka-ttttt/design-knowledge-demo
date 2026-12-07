import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export function NotFoundPage() {
  return (
    <section role="alert" className="mx-auto max-w-xl py-16 text-center">
      <h1 className="text-2xl font-bold">ページが見つかりません</h1>
      <p className="text-muted-foreground mt-2">指定されたURLに対応する画面はありません。</p>
      <div className="mt-6 flex justify-center gap-2">
        <Button asChild variant="outline"><Link to="/projects">案件ライブラリへ</Link></Button>
        <Button asChild variant="outline"><Link to="/knowledge">設計ナレッジへ</Link></Button>
        <Button asChild variant="outline"><Link to="/search">横断検索へ</Link></Button>
      </div>
    </section>
  );
}
