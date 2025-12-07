import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from "rehype-raw";
import { sanitizeComment } from '@/hooks/use-sanitize-comment';
import { useState } from 'react';

// Separate component for inline spoiler to properly use hooks
const InlineSpoiler = ({ children, ...htmlProps }: { children?: React.ReactNode; [key: string]: unknown }) => {
  const [isVisible, setIsVisible] = useState(false);

  let spanClassName = 'cursor-pointer';
  let spanStyle: React.CSSProperties = {};

  if (isVisible) {
    // Revealed state: no extra padding, no special background, allow text selection
    spanClassName += ' bg-transparent text-inherit';
  } else {
    // Hidden state: add padding, background, rounding, and prevent text selection
    spanClassName += ' bg-gray-500 text-gray-500 dark:bg-gray-700 dark:text-gray-700 select-none px-1 rounded';
    // Apply box-decoration-break for multi-line hidden spoilers to have rounded fragments
    spanStyle = {
      WebkitBoxDecorationBreak: 'clone', // For Safari and older Chrome/Edge
      boxDecorationBreak: 'clone',     // Standard property
    };
  }

  return (
    <span
      onClick={() => setIsVisible(!isVisible)}
      title={isVisible ? "Click to hide spoiler" : "Click to reveal spoiler"}
      className={spanClassName}
      style={spanStyle}
      {...htmlProps} // Spread remaining HTML attributes
    >
      {children}
    </span>
  );
};

interface MarkdownRendererProps {
  content: string;
  mark_words?: {
    bad_word: string;
    start_position: string;
    end_position: string;
    word: string;
  }[] | undefined,
}

const preprocessInlineSpoilers = (markdown: string): string => {
  // This regex looks for ||text|| and replaces it.
  // It captures the text between the double pipes.
  // Using a non-greedy match (.+?) to handle multiple spoilers on one line
  return markdown.replace(/\|\|(.+?)\|\|/g, '<inline-spoiler>$1</inline-spoiler>');
};

const injectMarkHighlights = (
  content: string,
  markWords: {
    bad_word: string;
    start_position?: string;
    end_position?: string;
    word: string;
  }[]
): string => {
  let updatedContent = content;

  const withPositions = markWords.filter(m => m.start_position && m.end_position);
  const withoutPositions = markWords.filter(m => !m.start_position || !m.end_position);

  // Handle position-based highlights (sort descending to avoid messing up indices)
  const sortedMarks = [...withPositions].sort((a, b) => parseInt(b.start_position!) - parseInt(a.start_position!));
  for (const { start_position, end_position } of sortedMarks) {
    const start = parseInt(start_position!, 10);
    const end = parseInt(end_position!, 10);

    if (isNaN(start) || isNaN(end) || start >= end || start < 0 || end > updatedContent.length) continue;

    updatedContent = updatedContent.slice(0, start) + `<mark>` + updatedContent.slice(start, end) + `</mark>` + updatedContent.slice(end);
  }

  // Handle word-only based highlights (replace all occurrences)
  for (const { word } of withoutPositions) {
    if (!word) continue;

    // Escape RegExp special characters and match whole words
    const escapedWord = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapedWord})`, 'gi');

    updatedContent = updatedContent.replace(regex, '<mark>$1</mark>');
  }

  return updatedContent;
};

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, mark_words }) => {
  let processedContent = preprocessInlineSpoilers(content);

  if (mark_words) {
    processedContent = injectMarkHighlights(processedContent, mark_words);
  }

  const contentWithUserLinks = processedContent.replace(/\/u\//g, `${process.env.NEXT_PUBLIC_LANDING_PAGE_URL}/user/`);

  const sanitized = sanitizeComment(contentWithUserLinks);

  

  return (
    <div className="markdown-content text-foreground/90 mb-3 break-words text-sm sm:text-base overflow-hidden max-w-full">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw]}
        components={{
          h1: ({ ...props }) => <h1 className="text-2xl font-bold mt-6 mb-4 pb-2 border-b border-border" {...props} />,
          h2: ({ ...props }) => <h2 className="text-xl font-bold mt-5 mb-3" {...props} />,
          h3: ({ ...props }) => <h3 className="text-lg font-semibold mt-4 mb-2" {...props} />,
          h4: ({ ...props }) => <h4 className="text-base font-semibold mt-3 mb-2" {...props} />,
          h5: ({ ...props }) => <h5 className="text-sm font-semibold mt-2 mb-1" {...props} />,
          h6: ({ ...props }) => <h6 className="text-xs font-semibold mt-2 mb-1" {...props} />,
          p: ({ ...props }) => <p className="mb-3 leading-relaxed last:mb-0" {...props} />,
          a: ({ ...props }) => <a className="text-primary hover:underline font-medium" target="_blank" rel="noopener noreferrer" {...props} />,
          code: ({ ...props }) => {
            const inline = 'inline' in props ? props.inline as boolean : false;
            return inline
              ? <code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono text-foreground" {...props} />
              : <div className="w-full overflow-x-auto my-3 rounded-md border border-border bg-muted/50"><code className="block p-3 text-sm font-mono" {...props} /></div>;
          },
          blockquote: ({ ...props }) => <blockquote className="border-l-4 border-primary/50 pl-4 italic text-muted-foreground my-4" {...props} />,
          ul: ({ ...props }) => <ul className="list-disc pl-6 mb-4 space-y-1" {...props} />,
          ol: ({ ...props }) => <ol className="list-decimal pl-6 mb-4 space-y-1" {...props} />,
          li: ({ ...props }) => <li className="pl-1" {...props} />,
          strong: ({ ...props }) => <strong className="font-bold text-foreground" {...props} />,
          em: ({ ...props }) => <em className="italic" {...props} />,
          hr: ({ ...props }) => <hr className="my-6 border-border" {...props} />,
          table: ({ ...props }) => <div className="overflow-x-auto my-4"><table className="w-full border-collapse text-sm" {...props} /></div>,
          th: ({ ...props }) => <th className="border border-border bg-muted px-4 py-2 text-left font-semibold" {...props} />,
          td: ({ ...props }) => <td className="border border-border px-4 py-2" {...props} />,
          // Add component for the custom 'inline-spoiler' tag
          'inline-spoiler': InlineSpoiler,
          mark: ({ children, ...htmlProps }: { children?: React.ReactNode; [key: string]: unknown }) => (
            <mark className="bg-yellow-300 dark:bg-yellow-600 text-black dark:text-white px-1 rounded" {...htmlProps}>
              {children}
            </mark>
          ),
        } as Record<string, React.ComponentType<Record<string, unknown>>>}
      >
        {sanitized}
      </ReactMarkdown>
    </div>
  );
};