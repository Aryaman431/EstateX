import { useEffect, useRef } from "react";
import { useCursor } from "../utils/helpers";

export const Cursor = () => {
  const { position, isHovering, isVisible, ref } = useCursor();
  const cursorRef = useRef(null);

  useEffect(() => {
    if (cursorRef.current) {
      cursorRef.current.style.left = `${position.x}px`;
      cursorRef.current.style.top = `${position.y}px`;
    }
  }, [position]);

  if (!isVisible) return null;

  return (
    <div
      ref={(el) => { cursorRef.current = el; ref(el); }}
      className={`cursor-dot ${isHovering ? "hover" : ""}`}
      aria-hidden="true"
    />
  );
};
