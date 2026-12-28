import type { FunctionComponent } from 'react'

/** A check for what is chosen, drawn in the weight of the plus */
const CheckIcon: FunctionComponent<{ size: number }> = ({ size }) => (
  <svg aria-hidden width={size} height={size} viewBox="0 0 14 14" fill="none">
    <path
      d="m2.25 7.5 3.25 3.25 6.25-7"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export default CheckIcon
