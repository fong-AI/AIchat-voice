import { useState } from "react";
import Button from "./Button";

// Simple icon components to avoid react-feather SSR issues
const CloudLightningIcon = ({ size = 16, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
  </svg>
);

const CloudOffIcon = ({ size = 16, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <line x1="1" y1="1" x2="23" y2="23"/>
    <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"/>
    <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"/>
  </svg>
);

const MessageSquareIcon = ({ size = 16, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
);

const LoaderIcon = ({ size = 16, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <line x1="12" y1="2" x2="12" y2="6"/>
    <line x1="12" y1="18" x2="12" y2="22"/>
    <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/>
    <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/>
    <line x1="2" y1="12" x2="6" y2="12"/>
    <line x1="18" y1="12" x2="22" y2="12"/>
    <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/>
    <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/>
  </svg>
);

function SessionStopped({ startSession }) {
  const [isActivating, setIsActivating] = useState(false);

  function handleStartSession() {
    if (isActivating) return;

    setIsActivating(true);
    startSession();
  }

  return (
    <div className="flex items-center justify-center w-full h-full">
      <Button
        onClick={handleStartSession}
        className={isActivating ? "bg-gray-600" : "bg-blue-600 hover:bg-blue-700"}
        icon={<CloudLightningIcon height={16} />}
      >
        {isActivating ? "Đang khởi động..." : "Bắt đầu trò chuyện"}
      </Button>
    </div>
  );
}

function SessionActive({ stopSession, sendTextMessage, isProcessing }) {
  const [message, setMessage] = useState("");

  function handleSendClientEvent() {
    if (!message.trim() || isProcessing) return;
    
    sendTextMessage(message);
    setMessage("");
  }

  return (
    <div className="flex items-center justify-center w-full h-full gap-4">
      <div className="flex items-center gap-2 text-green-600 font-medium">
        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
        Đang trò chuyện
      </div>
      
      <div className="flex-1 relative">
        <input
          onKeyDown={(e) => {
            if (e.key === "Enter" && message.trim() && !isProcessing) {
              handleSendClientEvent();
            }
          }}
          type="text"
          placeholder={isProcessing ? "AI đang xử lý..." : "Nhập tin nhắn hoặc sử dụng giọng nói..."}
          className={`border border-gray-200 rounded-full p-4 w-full transition-colors ${
            isProcessing ? 'bg-gray-100 cursor-not-allowed' : 'bg-white hover:border-blue-300 focus:border-blue-500'
          }`}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          disabled={isProcessing}
        />
        {isProcessing && (
          <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
            <LoaderIcon size={16} className="animate-spin text-blue-500" />
          </div>
        )}
      </div>
      
      <Button
        onClick={handleSendClientEvent}
        icon={<MessageSquareIcon height={16} />}
        className={`${isProcessing ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600'}`}
        disabled={isProcessing}
      >
        {isProcessing ? 'Đang xử lý...' : 'Gửi'}
      </Button>
      
      <Button 
        onClick={stopSession} 
        icon={<CloudOffIcon height={16} />}
        className="bg-red-500 hover:bg-red-600"
      >
        Dừng
      </Button>
    </div>
  );
}

export default function SessionControls({
  startSession,
  stopSession,
  sendClientEvent,
  sendTextMessage,
  serverEvents,
  isSessionActive,
  isProcessing = false,
}) {
  return (
    <div className="flex gap-4 border-t-2 border-gray-200 h-full rounded-md">
      {isSessionActive ? (
        <SessionActive
          stopSession={stopSession}
          sendClientEvent={sendClientEvent}
          sendTextMessage={sendTextMessage}
          serverEvents={serverEvents}
          isProcessing={isProcessing}
        />
      ) : (
        <SessionStopped startSession={startSession} />
      )}
    </div>
  );
}
