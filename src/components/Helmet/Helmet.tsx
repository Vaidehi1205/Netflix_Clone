interface HelmetProps {
  title: string;
  description?: string;
}

export function Helmet({ title, description }: HelmetProps) {
  if (typeof document !== 'undefined') {
    document.title = title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta && description) meta.setAttribute('content', description);
  }
  return null;
}
