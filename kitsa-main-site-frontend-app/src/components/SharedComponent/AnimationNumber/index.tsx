// components/AnimationNumber.tsx
import { useEffect, useState, CSSProperties } from "react";

interface AnimationNumberProps {
  value: number;
  duration?: number;
  formatValue?: (value: number) => string | number;
  style?: CSSProperties;
}

const AnimationNumber = ({
  value,
  duration = 100,
  formatValue,
  style = {},
}: AnimationNumberProps) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let startTime: number | null = null;
    let animationFrame: number;
    const startValue = displayValue;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const percentage = Math.min(progress / duration, 1);
      const easing = (t: number) => 1 - Math.pow(1 - t, 3);
      const currentValue =
        startValue + (value - startValue) * easing(percentage);

      setDisplayValue(currentValue);

      if (percentage < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [value, duration, displayValue]);

  return (
    <span style={{ ...style }}>
      {formatValue
        ? formatValue(Math.round(displayValue))
        : Math.round(displayValue)}
    </span>
  );
};

export default AnimationNumber;
