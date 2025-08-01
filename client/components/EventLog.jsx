import { useEffect, useRef } from "react";

// Simple icon components to avoid react-feather SSR issues
const ClockIcon = ({ size = 16, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12,6 12,12 16,14"/>
  </svg>
);

const UserIcon = ({ size = 16, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);

const BotIcon = ({ size = 16, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <rect x="3" y="11" width="18" height="10" rx="2" ry="2"/>
    <circle cx="12" cy="16" r="2"/>
    <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
  </svg>
);

const MessageSquareIcon = ({ size = 16, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
);

export default function EventLog({ events }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, [events]);

  function getEventIcon(event) {
    switch (event.type) {
      case "session.start":
        return <ClockIcon size={16} className="text-green-500" />;
      case "session.stop":
        return <ClockIcon size={16} className="text-red-500" />;
      case "message.sent":
        return <UserIcon size={16} className="text-blue-500" />;
      case "message.received":
        return <BotIcon size={16} className="text-purple-500" />;
      default:
        return <MessageSquareIcon size={16} className="text-gray-500" />;
    }
  }

  function getEventColor(event) {
    switch (event.type) {
      case "session.start":
        return "bg-green-50 border-green-200";
      case "session.stop":
        return "bg-red-50 border-red-200";
      case "message.sent":
        return "bg-blue-50 border-blue-200";
      case "message.received":
        return "bg-purple-50 border-purple-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  }

  function formatEventContent(event) {
    if (event.type === "session.start" || event.type === "session.stop") {
      return (
        <div className="flex items-center gap-2">
          <span className="font-medium">{event.message}</span>
        </div>
      );
    }

    if (event.type === "message.sent" || event.type === "message.received") {
      const content = event.item?.content?.[0]?.text || event.item?.content?.[0]?.input_text || "Không có nội dung";
      return (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="font-medium">
              {event.type === "message.sent" ? "Bạn" : "AI Assistant"}
            </span>
            <span className="text-xs text-gray-500">
              {event.timestamp}
            </span>
          </div>
          <div className="text-gray-700 leading-relaxed">
            {content}
          </div>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-2">
        <span>{event.message || "Sự kiện không xác định"}</span>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        <div className="text-center">
          <MessageSquareIcon size={48} className="mx-auto mb-4 text-gray-300" />
          <p className="text-lg font-medium">Chưa có cuộc trò chuyện</p>
          <p className="text-sm">Bắt đầu phiên để trò chuyện với AI</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="space-y-4 p-4 h-full overflow-y-auto"
    >
      {events.map((event, index) => (
        <div
          key={event.event_id || index}
          className={`flex gap-3 p-4 rounded-lg border ${getEventColor(event)} transition-all hover:shadow-sm`}
        >
          <div className="flex-shrink-0 mt-1">
            {getEventIcon(event)}
          </div>
          <div className="flex-1 min-w-0">
            {formatEventContent(event)}
          </div>
        </div>
      ))}
    </div>
  );
}
