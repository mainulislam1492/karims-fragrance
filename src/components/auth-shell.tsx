export default function AuthShell({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="wrap grid place-items-center py-14"><div className="panel w-full max-w-md space-y-6 p-7"><h1 className="h2">{title}</h1>{children}</div></div>;
}
