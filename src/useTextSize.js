import { useEffect, useState } from "react";
import { readTextSize, setTextSize, onTextSize } from "./textSize.js";

// [size, setSize] for a Settings control or the menu. Every control on the
// page stays in step (the menu and a Settings tab can both be on screen).
export function useTextSize() {
  const [size, setSize] = useState(() => readTextSize());
  useEffect(() => onTextSize(setSize), []);
  return [size, setTextSize];
}
