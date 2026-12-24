export default function PageHead({ title, lead, children }: { title: string; lead?: string; children?: React.ReactNode }) {
  return (
    <div className="mx-pagehead">
      <div>
        <h1 className="mx-h2 mx-title">{title}</h1>
        {lead && <p className="mx-lead">{lead}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}
