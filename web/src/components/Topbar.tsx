interface Props {
  onContact: () => void;
  onNavigate: (page: "home" | "api" | "domain") => void;
}

export function Topbar({ onContact, onNavigate }: Props) {
  return (
    <div className="topbar">
      <a
        className="tb-logo"
        href="#/"
        onClick={(e) => {
          e.preventDefault();
          onNavigate("home");
        }}
      >
        <div className="tb-logo-icon">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="2.5"
          >
            <rect x="2" y="4" width="20" height="16" rx="3" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
        </div>
        <span className="tb-logo-name">TempMail</span>
      </a>
      <div className="tb-center">
        <nav className="tb-nav">
          <a
            href="#/domain"
            className="tb-link"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("domain");
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
            Thêm Domain
          </a>
          <a
            href="#/api"
            className="tb-link"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("api");
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M16 18 22 12 16 6" />
              <path d="M8 6 2 12 8 18" />
            </svg>
            API Docs
          </a>
        </nav>
      </div>
      <div className="tb-right">
        <div className="live-badge">
          <span className="live-dot" />
          Realtime
        </div>
        <button className="tb-btn" onClick={onContact}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          Liên hệ
        </button>
      </div>
    </div>
  );
}
