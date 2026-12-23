import { useId } from "react";

interface ResearchOfferProps {
  onAccept: () => void;
  onDecline: () => void;
}

export function ResearchOffer({ onAccept, onDecline }: ResearchOfferProps) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <div
      role="group"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className="mx-4 mb-3 flex flex-col gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm shadow-sm sm:flex-row sm:items-center"
    >
      <div className="flex flex-1 gap-3">
        <GlobeIcon />
        <div>
          <p id={titleId} className="font-semibold text-gray-900">
            Research this on the web?
          </p>
          <p id={descriptionId} className="mt-1 text-gray-700">
            Your notes don&apos;t cover this question. In research mode, answers come from web
            search results, with a link to every source. It stays on for follow-up questions until
            you end it, and you can turn what you learn into a new note.
          </p>
        </div>
      </div>

      <div className="flex shrink-0 justify-end gap-2">
        <button
          type="button"
          onClick={onDecline}
          className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-blue-50"
        >
          Not now
        </button>
        <button
          type="button"
          onClick={onAccept}
          className="rounded-lg bg-blue-600 px-3 py-1.5 font-medium text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-blue-50"
        >
          Start research
        </button>
      </div>
    </div>
  );
}

function GlobeIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      className="mt-0.5 h-5 w-5 shrink-0 text-blue-600"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.5 3.75 5.5 3.75 9s-1.25 6.5-3.75 9M12 3c-2.5 2.5-3.75 5.5-3.75 9s1.25 6.5 3.75 9" />
    </svg>
  );
}
