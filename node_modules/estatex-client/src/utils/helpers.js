import { useEffect, useRef, useState, useCallback } from "react";

export function useReducedMotion() {
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(mediaQuery.matches);
    const handler = (e) => setReduceMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);
  return reduceMotion;
}

export function useCursor() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const reduceMotion = useReducedMotion();
  const isTouch = typeof window !== "undefined" && window.matchMedia("(hover: none)").matches;

  useEffect(() => {
    if (reduceMotion || isTouch) {
      setIsVisible(false);
      return;
    }
    const handleMove = (e) => setPosition({ x: e.clientX, y: e.clientY });
    const handleLeave = () => setIsVisible(false);
    const handleEnter = () => setIsVisible(true);
    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseleave", handleLeave);
    window.addEventListener("mouseenter", handleEnter);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseleave", handleLeave);
      window.removeEventListener("mouseenter", handleEnter);
    };
  }, [reduceMotion, isTouch]);

  const ref = useCallback((node) => {
    if (node) {
      node.addEventListener("mouseenter", () => setIsHovering(true));
      node.addEventListener("mouseleave", () => setIsHovering(false));
    }
  }, []);

  return { position, isHovering, isVisible, ref };
}

export function useScrollPosition() {
  const [scrollY, setScrollY] = useState(0);
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  return scrollY;
}

export function useIntersectionObserver(options = {}) {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const elementRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) {
      setIsIntersecting(true);
      return;
    }
    const element = elementRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting);
    }, { threshold: 0.1, rootMargin: "50px", ...options });
    observer.observe(element);
    return () => observer.disconnect();
  }, [reduceMotion, options]);

  return [elementRef, isIntersecting];
}

export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export function formatPrice(price, listingType = "Buy") {
  if (listingType === "Rent") {
    return `₹${(price / 100000).toFixed(1)}L/month`;
  }
  if (price >= 10000000) {
    return `₹${(price / 10000000).toFixed(2)}Cr`;
  }
  if (price >= 100000) {
    return `₹${(price / 100000).toFixed(1)}L`;
  }
  return `₹${price.toLocaleString()}`;
}

export function formatPricePerSqFt(price, area) {
  if (!area) return "";
  return `₹${Math.round(price / area).toLocaleString()}/sq.ft.`;
}

export function calculateEMI(principal, annualRate, years) {
  const monthlyRate = annualRate / 12 / 100;
  const months = years * 12;
  if (monthlyRate === 0) return principal / months;
  const emi = principal * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1);
  return Math.round(emi);
}

export function generateId() {
  return Math.random().toString(36).substring(2, 15);
}
