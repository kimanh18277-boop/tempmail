interface Props {
  onClose: () => void;
}

export function ContactModal({ onClose }: Props) {
  return (
    <div className="modal-overlay open" onClick={onClose}>
      <div
        className="modal-box cmodal-box"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-topline" />
        <div className="modal-head">
          <div style={{ flex: 1 }}>
            <div className="modal-subj">Liên hệ</div>
            <div className="modal-meta">
              <span className="meta-chip">Hỗ trợ & Phản hồi</span>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal-content">
          <div className="cinfo">
            <div className="ci-title">Về dự án</div>
            <div className="ci-text">
              TempMail là dịch vụ email tạm thời <b>self-hosted, mã nguồn mở</b>.
              Source code có sẵn trên{" "}
              <a
                href="https://github.com/kimanh18277-boop/tempmail"
                target="_blank"
                rel="noreferrer"
              >
                GitHub
              </a>
              .
            </div>
          </div>
          <a className="clink" href="mailto:admin@tunaonag.dev">
            <div className="clink-ic">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="2" y="4" width="20" height="16" rx="3" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </div>
            <div>
              <div className="clink-lbl">Email</div>
              <div className="clink-val">admin@tunaonag.dev</div>
            </div>
          </a>
          <a
            className="clink"
            href="https://github.com/kimanh18277-boop/tempmail"
            target="_blank"
            rel="noreferrer"
          >
            <div className="clink-ic">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                stroke="none"
              >
                <path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2.1c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2.9-.3 1.9-.4 2.9-.4 1 0 2 .1 2.9.4 2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.7.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5z" />
              </svg>
            </div>
            <div>
              <div className="clink-lbl">GitHub</div>
              <div className="clink-val">kimanh18277-boop/tempmail</div>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}
