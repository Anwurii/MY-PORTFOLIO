/**
 * The two hand-drawn marks on the About page, traced from the design.
 *
 * The arrow is the blue-violet one that curls down out of the handwritten
 * note and points at the play button. Its colour in the reference samples
 * rgb(89,80,151) at the brightest, which is a 1px stroke already blended
 * with the black behind it — opened back up, the ink itself is about
 * #8a7bf5.
 */
export function NoteArrow() {
  return (
    <svg
      className="about__arrow"
      viewBox="0 0 38 44"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M34 2C33 13 27 22 17 29c-4 3-8 5-12 7"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M14 33l-9 3 3-9"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
