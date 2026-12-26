/** Takes the height nothing else on the screen needs; shows its content only if that is enough. */
export function Fill({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`fill ${className}`}>
      <div className="fill-box">{children}</div>
    </div>
  );
}
