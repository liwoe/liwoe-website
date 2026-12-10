import katex from "katex";
import "katex/dist/katex.min.css";

interface MathProps {
  tex: string;
  block?: boolean;
  className?: string;
}

export default function Math({ tex, block = false, className = "" }: MathProps) {
  const html = katex.renderToString(tex, {
    displayMode: block,
    throwOnError: false,
  });

  if (block) {
    return (
      <div
        className={`my-6 overflow-x-auto py-2 text-center ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
