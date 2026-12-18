import { useState, type ReactNode } from "react";

export default function Testaroo(): ReactNode {
  const [count, setCount] = useState(0);

  return (
    <button
      onClick={(): void => {
        setCount(count + 1);
      }}
    >
      Count: {count}
    </button>
  );
}
