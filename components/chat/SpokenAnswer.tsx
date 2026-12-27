import type { FunctionComponent, ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const Line: FunctionComponent<{ children?: ReactNode }> = ({ children }) => (
  <div>{children}</div>
)
const Cell: FunctionComponent<{ children?: ReactNode }> = ({ children }) => (
  <span>{children}, </span>
)

/**
 * An answer as an announcement: its words a line at a time, without the marks
 * of its markdown. Nor its links and headings, which the answer itself holds
 * and would be met twice.
 */
const SpokenAnswer: FunctionComponent<{ text: string }> = ({ text }) => (
  <ReactMarkdown
    remarkPlugins={[remarkGfm]}
    allowedElements={['p', 'li', 'tr', 'th', 'td']}
    unwrapDisallowed
    components={{ li: Line, tr: Line, th: Cell, td: Cell }}
  >
    {text}
  </ReactMarkdown>
)

export default SpokenAnswer
