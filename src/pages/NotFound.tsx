import { Compass, Home } from "lucide-react";
import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

import { EmptyState } from "@/design-system";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404: missing route", location.pathname);
  }, [location.pathname]);

  return (
    <div className="mx-auto flex min-h-screen max-w-layout items-center justify-center px-4 py-section">
      <EmptyState
        title="页面不存在"
        description={`路径 “${location.pathname}” 不在当前工具中。你可以返回首页继续使用做饭助手。`}
        icon={Compass}
        actions={
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-pill border border-primary/20 bg-primary px-5 py-3 text-sm font-semibold text-inverse no-underline shadow-surface transition hover:bg-primary-strong"
          >
            <Home className="h-4 w-4" />
            返回首页
          </Link>
        }
      />
    </div>
  );
};

export default NotFound;
