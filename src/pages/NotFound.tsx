import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6">
      <div className="text-center">
        <p className="text-eyebrow uppercase font-semibold text-primary mb-3">404</p>
        <h1 className="text-title mb-3">This page isn't in the book</h1>
        <p className="text-muted-foreground mb-6">The link may be old or mistyped.</p>
        <a
          href="/home"
          className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Back to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
