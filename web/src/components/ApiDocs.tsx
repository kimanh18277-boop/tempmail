interface Props {
  onBack: () => void;
}

export function ApiDocs({ onBack }: Props) {
  return (
    <div className="inbox-main" style={{ overflowY: "auto" }}>
      <div className="inbox-bar">
        <div className="inbox-bar-title">API Docs</div>
        <div className="ib-spacer" />
        <button className="tb-btn" onClick={onBack}>
          ← Quay lại
        </button>
      </div>
      <div style={{ padding: 24, maxWidth: 920 }}>
        <p style={{ color: "#94a3b8", fontSize: 14, marginBottom: 24 }}>
          REST API + WebSocket để truy cập hộp thư tạm thời. Mọi endpoint đều
          public, không cần auth.
        </p>

        <Endpoint
          method="GET"
          path="/api/config"
          desc="Trả về danh sách domains đang phục vụ và thời gian giữ email."
          example={`{
  "domains": ["tunaonag.dev", "mail.tunaonag.dev"],
  "retentionHours": 24
}`}
        />

        <Endpoint
          method="GET"
          path="/api/stats"
          desc="Số liệu thống kê tổng thể của server."
          example={`{
  "totalReceived": 12345,
  "totalStored": 678,
  "domains": 2,
  "connections": 4
}`}
        />

        <Endpoint
          method="GET"
          path="/api/inbox/:address"
          desc="Lấy danh sách email gần nhất của một địa chỉ. Tham số ?limit (mặc định 50, tối đa 200)."
          example={`{
  "inbox": "user@tunaonag.dev",
  "count": 1,
  "messages": [{
    "id": "abc123",
    "from": { "address": "x@y.com", "name": null },
    "to": ["user@tunaonag.dev"],
    "subject": "Hello",
    "text": "...",
    "html": "<p>...</p>",
    "size": 532,
    "receivedAt": 1700000000000,
    "attachments": []
  }]
}`}
        />

        <Endpoint
          method="DELETE"
          path="/api/inbox/:address"
          desc="Xoá toàn bộ email của một địa chỉ."
          example={`{ "deleted": 7 }`}
        />

        <Endpoint
          method="GET"
          path="/api/message/:id"
          desc="Chi tiết một email theo id."
        />

        <Endpoint
          method="DELETE"
          path="/api/message/:id"
          desc="Xoá một email theo id."
          example={`{ "deleted": true }`}
        />

        <Endpoint
          method="WS"
          path="/ws?inbox=:address"
          desc="WebSocket realtime. Khi có email mới, server gửi { type: 'messages', messages: [...] }."
          example={`// browser
const ws = new WebSocket("wss://tunaonag.dev/ws?inbox=user@tunaonag.dev");
ws.onmessage = e => console.log(JSON.parse(e.data));`}
        />
      </div>
    </div>
  );
}

function Endpoint({
  method,
  path,
  desc,
  example,
}: {
  method: string;
  path: string;
  desc: string;
  example?: string;
}) {
  const colors: Record<string, string> = {
    GET: "#10b981",
    POST: "#3b82f6",
    DELETE: "#f43f5e",
    WS: "#a78bfa",
  };
  return (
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
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 8,
        }}
      >
        <span
          style={{
            padding: "3px 9px",
            borderRadius: 5,
            background: `${colors[method] ?? "#64748b"}22`,
            border: `1px solid ${colors[method] ?? "#64748b"}55`,
            color: colors[method] ?? "#94a3b8",
            fontSize: 11,
            fontWeight: 700,
            fontFamily: "JetBrains Mono, monospace",
          }}
        >
          {method}
        </span>
        <code
          style={{
            fontFamily: "JetBrains Mono, monospace",
            fontSize: 13,
            color: "#e2e8f0",
          }}
        >
          {path}
        </code>
      </div>
      <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: example ? 12 : 0 }}>
        {desc}
      </div>
      {example && (
        <pre
          style={{
            background: "#070810",
            padding: 12,
            borderRadius: 8,
            border: "1px solid #1e2535",
            color: "#cbd5e1",
            fontSize: 12,
            fontFamily: "JetBrains Mono, monospace",
            margin: 0,
            overflowX: "auto",
          }}
        >
          {example}
        </pre>
      )}
    </div>
  );
}
