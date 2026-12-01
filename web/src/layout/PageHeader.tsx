export interface PageHeaderProps {
  title: string;
  intro?: string;
}

export default function PageHeader({ title, intro }: PageHeaderProps) {
  return (
    <div className="mb-6">
      <h1 className="font-heading text-2xl font-bold text-text">{title}</h1>
      {intro && <p className="mt-1 text-text-muted">{intro}</p>}
    </div>
  );
}
