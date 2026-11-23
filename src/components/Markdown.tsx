import ReactMarkdown from 'react-markdown'

/**
 * Renders a project write-up. react-markdown ignores raw HTML by default, so the text
 * can't inject scripts. Styling lives under `.markdown` in index.css.
 */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="markdown">
      <ReactMarkdown
        components={{
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
