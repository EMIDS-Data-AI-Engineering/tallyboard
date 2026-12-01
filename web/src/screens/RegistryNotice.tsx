interface RegistryNoticeProps {
  title: string;
  message: string;
}

export default function RegistryNotice({ title, message }: RegistryNoticeProps) {
  return (
    <div className="rounded-lg border border-primary bg-accent-pink p-4 text-text">
      <strong className="block">{title}</strong>
      <p>{message}</p>
    </div>
  );
}
