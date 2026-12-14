import { useEffect, useRef } from "react";
import { Kawarp } from "@kawarp/core";
import { useReducedMotion } from "motion/react";

export default function SpotifyPlaybackBackdrop({ imageUrl }: { imageUrl: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const element = canvas.current;
    if (!element || reduceMotion) return;

    let effect: Kawarp;
    try {
      effect = new Kawarp(element, {
        blurPasses: 7,
        animationSpeed: 1,
        warpIntensity: 1,
        saturation: 1,
        tintIntensity: 0,
      });
    } catch {
      return;
    }

    const resize = () => {
      const { clientWidth, clientHeight } = element;
      if (!clientWidth || !clientHeight) return;
      element.width = Math.max(1, Math.round(clientWidth * 0.75));
      element.height = Math.max(1, Math.round(clientHeight * 0.75));
      effect.resize();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);

    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      try {
        resize();
        effect.loadImageElement(image);
        effect.start();
        element.style.visibility = "visible";
      } catch {
        // The blurred cover is already visible if WebGL cannot render the image.
      }
    };

    const handleContextLost = () => {
      image.onload = null;
      element.style.visibility = "hidden";
      observer.disconnect();
      effect.stop();
    };
    element.addEventListener("webglcontextlost", handleContextLost, { once: true });
    image.src = imageUrl;

    return () => {
      image.onload = null;
      element.style.visibility = "hidden";
      element.removeEventListener("webglcontextlost", handleContextLost);
      observer.disconnect();
      effect.dispose();
    };
  }, [imageUrl, reduceMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 opacity-50 [mask-image:linear-gradient(to_right,transparent_12%,black_76%)] forced-colors:hidden"
    >
      <img
        src={imageUrl}
        alt=""
        className="absolute inset-0 size-full scale-125 object-cover blur-2xl"
      />
      <canvas ref={canvas} className="invisible absolute inset-0 size-full motion-reduce:hidden" />
    </div>
  );
}
