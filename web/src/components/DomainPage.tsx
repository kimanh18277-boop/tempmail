interface Props {
  domains: string[];
  onBack: () => void;
}

export function DomainPage({ domains, onBack }: Props) {
  return (
    <div className="inbox-main" style={{ overflowY: "auto" }}>
      <div className="inbox-bar">
        <div className="inbox-bar-title">Thêm Domain</div>
        <div className="ib-spacer" />
        <button className="tb-btn" onClick={onBack}>
          ← Quay lại
        </button>
      </div>
      <div style={{ padding: 24, maxWidth: 760 }}>
        <p style={{ color: "#94a3b8", fontSize: 14, marginBottom: 16 }}>
          Bạn có thể trỏ domain riêng của mình về server và tự nhận email tại
          địa chỉ <code>any@yourdomain.com</code>.
        </p>

        <div
          style={{
            background: "#111520",
            border: "1px solid #1e2535",
            borderRadius: 12,
            padding: 16,
            marginBottom: 14,
          }}
        >
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "#a78bfa",
              letterSpacing: 1.5,
              marginBottom: 10,
              textTransform: "uppercase",
            }}
          >
            Domain đang hoạt động
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {domains.map((d) => (
              <span
                key={d}
                style={{
                  padding: "5px 10px",
                  borderRadius: 6,
                  background: "rgba(124,58,237,0.12)",
                  border: "1px solid rgba(124,58,237,0.25)",
                  color: "#c4b5fd",
                  fontFamily: "JetBrains Mono, monospace",
                  fontSize: 12,
                }}
              >
                {d}
              </span>
            ))}
          </div>
        </div>

        <h3 style={{ color: "#e2e8f0", fontSize: 14, margin: "20px 0 8px" }}>
          1. Cập nhật DNS
        </h3>
        <p style={{ color: "#94a3b8", fontSize: 13, marginBottom: 8 }}>
          Tại nhà cung cấp DNS của bạn, thêm các bản ghi sau cho domain mới (ví
          dụ <code>example.com</code>):
        </p>
        <pre
          style={{
            background: "#070810",
            padding: 14,
            borderRadius: 10,
            border: "1px solid #1e2535",
            color: "#cbd5e1",
            fontSize: 12,
            fontFamily: "JetBrains Mono, monospace",
          }}
        >
          {`A     mail   <SERVER_IP>
MX    @      mail.example.com.   priority 10`}
        </pre>

        <h3 style={{ color: "#e2e8f0", fontSize: 14, margin: "20px 0 8px" }}>
          2. Cập nhật server
        </h3>
        <p style={{ color: "#94a3b8", fontSize: 13, marginBottom: 8 }}>
          Mở file <code>/etc/tempmail.env</code> trên VPS và thêm domain vào
          biến <code>DOMAINS</code>:
        </p>
        <pre
          style={{
            background: "#070810",
            padding: 14,
            borderRadius: 10,
            border: "1px solid #1e2535",
            color: "#cbd5e1",
            fontSize: 12,
            fontFamily: "JetBrains Mono, monospace",
          }}
        >
          {`DOMAINS=tunaonag.dev,mail.tunaonag.dev,example.com,mail.example.com`}
        </pre>
        <p style={{ color: "#94a3b8", fontSize: 13, marginTop: 8 }}>
          Sau đó restart service: <code>sudo systemctl restart tempmail</code>.
        </p>
      </div>
    </div>
  );
}
