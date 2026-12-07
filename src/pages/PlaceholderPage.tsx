import { Construction } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

/** 実装前の画面の仮表示（D2以降で置き換える） */
export function PlaceholderPage({ title, screen, phase }: { title: string; screen: string; phase: string }) {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <section className="mx-auto max-w-xl py-16 text-center">
      <Construction className="text-muted-foreground mx-auto mb-4 size-8" aria-hidden="true" />
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-muted-foreground mt-2">
        {screen} はフェーズ {phase} で実装予定です。
      </p>
      <p className="text-muted-foreground mt-1 font-mono text-xs">{location.pathname + location.search}</p>
      <Button variant="outline" className="mt-6" onClick={() => navigate(-1)}>
        前の画面に戻る
      </Button>
    </section>
  );
}
