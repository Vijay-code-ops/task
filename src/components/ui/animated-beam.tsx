
"use client";

import { cn } from "@/lib/utils";
import { motion, useInView } from "framer-motion";
import React,
{
  FC,
  ReactNode,
  useEffect,
  useRef,
  useState
} from "react";

interface AnimatedBeamProps {
  className?: string;
  containerRef: React.RefObject<HTMLElement>; // Use specific ref type
  fromRef: React.RefObject<HTMLElement>;
  toRef: React.RefObject<HTMLElement>;
  curvature?: number;
  reverse?: boolean;
  pathColor?: string;
  pathWidth?: number;
  pathOpacity?: number;
  gradientStartColor?: string;
  gradientStopColor?: string;
  delay?: number;
  duration?: number;
  children?: ReactNode;
}

export const AnimatedBeam: FC<AnimatedBeamProps> = ({
  className,
  containerRef,
  fromRef,
  toRef,
  curvature = 0,
  reverse = false,
  pathColor = "gray",
  pathWidth = 2,
  pathOpacity = 0.2,
  gradientStartColor = "#29ABE2",
  gradientStopColor = "#70D6FF",
  delay = 0,
  duration = 1,
  children,
}) => {
  const [pathD, setPathD] = useState("");
  const [svgDimensions, setSvgDimensions] = useState({ width: 0, height: 0 });

  // Helper function to compute dimensions
  const computeDimensions = () => {
    if (
      containerRef.current &&
      fromRef.current &&
      toRef.current
    ) {
      const containerRect = containerRef.current.getBoundingClientRect();
      const fromRect = fromRef.current.getBoundingClientRect();
      const toRect = toRef.current.getBoundingClientRect();

      const newSvgDimensions = {
        width: containerRect.width,
        height: containerRect.height,
      };

      if (
        newSvgDimensions.width !== svgDimensions.width ||
        newSvgDimensions.height !== svgDimensions.height
      ) {
        setSvgDimensions(newSvgDimensions);
      }

      // Calculate the start and end points of the beam
      const startX =
        fromRect.left -
        containerRect.left +
        fromRect.width / 2;
      const startY =
        fromRect.top -
        containerRect.top +
        fromRect.height / 2;
      const endX =
        toRect.left -
        containerRect.left +
        toRect.width / 2;
      const endY =
        toRect.top -
        containerRect.top +
        toRect.height / 2;

      const controlY = startY - curvature;
      const controlX = endX - curvature;

      setPathD(
        `M ${startX},${startY} Q ${
          (startX + endX) / 2
        },${controlY} ${endX},${endY}`
      );
    }
  };

  // Trigger computation on mount and resize
  useEffect(() => {
    computeDimensions();
    window.addEventListener("resize", computeDimensions);

    return () => {
      window.removeEventListener("resize", computeDimensions);
    };
  }, [containerRef, fromRef, toRef]);

  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });

  return (
    <div
      ref={ref}
      className="pointer-events-none absolute left-0 top-0 h-full w-full"
    >
      <svg
        width={svgDimensions.width}
        height={svgDimensions.height}
        className="pointer-events-none"
      >
        <defs>
          <motion.linearGradient
            id="gradient"
            gradientUnits="userSpaceOnUse"
            initial={{
              x1: "0%",
              x2: "0%",
              y1: "0%",
              y2: "0%",
            }}
            animate={{
              x1: inView ? "100%" : "0%",
              x2: inView ? "100%" : "0%",
              y1: inView ? "100%" : "0%",
              y2: inView ? "100%" : "0%",
            }}
            transition={{
              delay,
              duration,
              ease: [0.16, 1, 0.3, 1], // Power curve
              repeat: Infinity,
              repeatDelay: 0,
            }}
          >
            <stop stopColor={gradientStartColor} stopOpacity="0"></stop>
            <stop stopColor={gradientStartColor}></stop>
            <stop offset="32.5%" stopColor={gradientStopColor}></stop>
            <stop offset="100%" stopColor={gradientStopColor} stopOpacity="0"></stop>
          </motion.linearGradient>
        </defs>
        {pathD && (
          <motion.path
            d={pathD}
            stroke={pathColor}
            fill="none"
            strokeWidth={pathWidth}
            strokeOpacity={pathOpacity}
            strokeLinecap="round"
          ></motion.path>
        )}
        {pathD && (
          <motion.path
            d={pathD}
            fill="none"
            strokeWidth={pathWidth}
            stroke="url(#gradient)"
            strokeLinecap="round"
          ></motion.path>
        )}
      </svg>
      {children}
    </div>
  );
};
