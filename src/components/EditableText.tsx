import { Fragment } from "react";
import { parseEditableSegments } from "../fp/portfolioDomain";

interface EditableTextProps {
  readonly text: string;
}

export const EditableText = ({ text }: EditableTextProps) => (
  <>
    {parseEditableSegments(text).map((segment, offset) =>
      segment.kind === "slot" ? (
        <span key={`slot-${segment.value}-${offset}`} className="slot-chip">
          {segment.value}
        </span>
      ) : (
        <Fragment key={`txt-${offset}`}>{segment.value}</Fragment>
      ),
    )}
  </>
);
