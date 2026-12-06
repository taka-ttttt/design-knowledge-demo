import { useLocation } from 'react-router-dom';

/** 実装前の画面の仮表示（D1以降で置き換える） */
export function PlaceholderPage({ title, screen, phase }: { title: string; screen: string; phase: string }) {
  const location = useLocation();
  return (
    <section>
      <div className="page-header">
        <h1>{title}</h1>
        <p className="page-lead">
          {screen} はフェーズ {phase} で実装予定です。
        </p>
      </div>
      <div className="empty-state">
        この画面はまだ実装されていません。<code>{location.pathname + location.search}</code>
      </div>
    </section>
  );
}
