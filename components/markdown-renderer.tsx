import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from "rehype-raw";
import { sanitizeComment } from '@/hooks/use-sanitize-comment';
import { useState } from 'react';
import { Element } from 'hast';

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
  // Using a non-greedy match (.+?) and the 's' (dotall) flag to handle multiple spoilers on one line and across multiple lines.
  return markdown.replace(/\|\|(.+?)\|\|/gs, '<inline-spoiler>$1</inline-spoiler>');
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
      <div className="markdown-content text-text-primary/80  mb-3 whitespace-pre-wrap break-words text-sm sm:text-base overflow-x-auto max-w-full">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw]}
        components={{
          // ... (other components like p, a, code, etc.) ...
          p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
          a: ({node, ...props}) => <a className="text-primary hover:underline" target="_blank" rel="noopener noreferrer" {...props} />,
          code: ({node, inline, ...props}) =>
            inline
              ? <code className="bg-foreground-hover px-1 py-0.5 rounded text-sm font-mono" {...props} />
              : <code className="block bg-foreground-hover p-2 rounded text-sm font-mono my-2 overflow-x-auto" {...props} />,
          blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-border pl-4 italic text-text-secondary my-2" {...props} />,
          ul: ({node, ...props}) => <ul className="list-disc pl-6 mb-2" {...props} />,
          ol: ({node, ...props}) => <ol className="list-decimal pl-6 mb-2" {...props} />,
          li: ({node, ...props}) => <li className="mb-1" {...props} />,
          strong: ({node, ...props}) => <strong className="font-bold" {...props} />,
          em: ({node, ...props}) => <em className="italic" {...props} />,
          hr: ({node, ...props}) => <hr className="my-4 border-border" {...props} />,
          // Add component for the custom 'inline-spoiler' tag
          'inline-spoiler': ({ node, children, ...htmlProps }: { node: Element; children?: React.ReactNode; [key: string]: any }) => {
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
          },
          mark: ({ node, children, ...htmlProps }) => (
            <mark className="bg-yellow-300 dark:bg-yellow-600 text-black dark:text-white px-1 rounded" {...htmlProps}>
              {children}
            </mark>
          ),
        }}
      >
        {sanitized}
      </ReactMarkdown>
    </div>
  );
};