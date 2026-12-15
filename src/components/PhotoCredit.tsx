/** "Photo: {credit}", a link when the picture has a source page. */
export function PhotoCredit({ credit, href, className }: { credit: string; href?: string; className?: string }) {
  const text = `Photo: ${credit}`;
  if (!href) return <span className={className}>{text}</span>;
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {text}
    </a>
  );
}
