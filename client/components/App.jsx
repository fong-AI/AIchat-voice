import { useEffect, useRef, useState } from "react";
import logo from "/assets/openai-logomark.svg";
import EventLog from "./EventLog";
import SessionControls from "./SessionControls";
import ToolPanel from "./ToolPanel";
import VoiceRecognition from "./VoiceRecognition";

export default function App() {
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [events, setEvents] = useState([]);
  const [dataChannel, setDataChannel] = useState(null);
  const [voiceTranscript, setVoiceTranscript] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const peerConnection = useRef(null);
  const audioElement = useRef(null);
  const voiceRecognitionRef = useRef(null);

  async function startSession() {
    try {
      console.log("Starting real-time voice conversation session with Gemini...");
      
      // Set session as active immediately
      setIsSessionActive(true);
      setEvents([]);
      
      // Add session start event
      const startEvent = {
        type: "session.start",
        event_id: crypto.randomUUID(),
        message: "Phiên trò chuyện real-time với Gemini AI đã được khởi động"
      };
      
      setEvents((prev) => [{
        ...startEvent,
        timestamp: new Date().toLocaleTimeString(),
      }, ...prev]);

      // Simulate AI greeting
      setTimeout(() => {
        const greetingEvent = {
          type: "message.received",
          item: {
            type: "message",
            role: "assistant",
            content: [
              {
                type: "text",
                text: "Xin chào! Tôi là trợ lý AI Gemini. Bạn có thể trò chuyện với tôi bằng giọng nói hoặc nhập text. Tôi sẽ lắng nghe và trả lời bạn một cách tự nhiên.",
              },
            ],
          },
        };
        sendClientEvent(greetingEvent);
        
        // Auto-speak the greeting
        if (voiceRecognitionRef.current && voiceRecognitionRef.current.speak) {
          voiceRecognitionRef.current.speak("Xin chào! Tôi là trợ lý AI Gemini. Bạn có thể trò chuyện với tôi bằng giọng nói hoặc nhập text.");
        }
      }, 1000);

    } catch (error) {
      console.error("Error starting session:", error);
      
      let errorMessage = "Không thể khởi động phiên.";
      
      if (error.name === "NotAllowedError") {
        errorMessage = "Microphone bị từ chối. Vui lòng cho phép quyền truy cập microphone và thử lại.";
      } else if (error.name === "NotFoundError") {
        errorMessage = "Không tìm thấy microphone. Vui lòng kiểm tra thiết bị âm thanh.";
      } else if (error.name === "NotReadableError") {
        errorMessage = "Không thể truy cập microphone. Có thể đang được sử dụng bởi ứng dụng khác.";
      } else {
        errorMessage = `Lỗi: ${error.message}`;
      }
      
      alert(errorMessage);
    }
  }

  // Stop current session
  function stopSession() {
    const stopEvent = {
      type: "session.stop",
      event_id: crypto.randomUUID(),
      message: "Phiên đã được dừng"
    };
    
    setEvents((prev) => [{
      ...stopEvent,
      timestamp: new Date().toLocaleTimeString(),
    }, ...prev]);

    setIsSessionActive(false);
    setDataChannel(null);
    peerConnection.current = null;
  }

  // Send a message to the model
  function sendClientEvent(message) {
    const timestamp = new Date().toLocaleTimeString();
    message.event_id = message.event_id || crypto.randomUUID();

    if (!message.timestamp) {
      message.timestamp = timestamp;
    }
    
    setEvents((prev) => [message, ...prev]);
    
    if (dataChannel) {
      dataChannel.send(JSON.stringify(message));
    }
  }

  // Send a text message to Gemini API
  async function sendTextMessage(message) {
    if (!message.trim()) return;
    
    setIsProcessing(true);
    
    const event = {
      type: "message.sent",
      item: {
        type: "message",
        role: "user",
        content: [
          {
            type: "input_text",
            text: message,
          },
        ],
      },
    };

    sendClientEvent(event);
    
    try {
      // Call Gemini API
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.reply) {
        const responseEvent = {
          type: "message.received",
          item: {
            type: "message",
            role: "assistant",
            content: [
              {
                type: "text",
                text: data.reply,
              },
            ],
          },
        };
        sendClientEvent(responseEvent);
        
        // Auto-speak the response
        if (voiceRecognitionRef.current && voiceRecognitionRef.current.speak) {
          voiceRecognitionRef.current.speak(data.reply);
        }
      } else {
        throw new Error("No reply from Gemini API");
      }
      
    } catch (error) {
      console.error("Error calling Gemini API:", error);
      
      // Fallback response
      const fallbackResponse = "Xin lỗi, tôi đang gặp sự cố kỹ thuật. Bạn có thể thử lại sau không?";
      
      const responseEvent = {
        type: "message.received",
        item: {
          type: "message",
          role: "assistant",
          content: [
            {
              type: "text",
              text: fallbackResponse,
            },
          ],
        },
      };
      sendClientEvent(responseEvent);
      
      // Auto-speak the fallback response
      if (voiceRecognitionRef.current && voiceRecognitionRef.current.speak) {
        voiceRecognitionRef.current.speak(fallbackResponse);
      }
    } finally {
      setIsProcessing(false);
    }
  }

  // Handle voice transcript with improved processing
  function handleVoiceTranscript(transcript) {
    setVoiceTranscript(transcript);
    
    // Only send if transcript is meaningful
    if (transcript.trim().length > 2) {
      sendTextMessage(transcript);
    }
  }

  // Handle AI speech synthesis
  function handleAISpeak(text) {
    if (voiceRecognitionRef.current && voiceRecognitionRef.current.speak) {
      voiceRecognitionRef.current.speak(text);
    }
  }

  return (
    <>
      <nav className="absolute top-0 left-0 right-0 h-16 flex items-center bg-white border-b border-gray-200">
        <div className="flex items-center gap-4 w-full m-4 pb-2">
          <img style={{ width: "24px" }} src={logo} />
          <h1 className="text-xl font-semibold text-gray-800">Real-time Voice AI (Gemini)</h1>
          {isSessionActive && (
            <div className="flex items-center gap-2 ml-auto">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-green-600 font-medium">Đang hoạt động</span>
            </div>
          )}
        </div>
      </nav>
      
      <main className="absolute top-16 left-0 right-0 bottom-0 bg-gray-50">
        <section className="absolute top-0 left-0 right-[380px] bottom-0 flex">
          <section className="absolute top-0 left-0 right-0 bottom-32 px-4 overflow-y-auto">
            <EventLog events={events} />
          </section>
          <section className="absolute h-32 left-0 right-0 bottom-0 p-4 bg-white border-t border-gray-200">
            <SessionControls
              startSession={startSession}
              stopSession={stopSession}
              sendClientEvent={sendClientEvent}
              sendTextMessage={sendTextMessage}
              events={events}
              isSessionActive={isSessionActive}
              isProcessing={isProcessing}
            />
          </section>
        </section>
        
        <section className="absolute top-0 w-[380px] right-0 bottom-0 p-4 pt-0 overflow-y-auto bg-white border-l border-gray-200">
          <div className="space-y-4">
            <VoiceRecognition 
              ref={voiceRecognitionRef}
              onTranscript={handleVoiceTranscript}
              onSpeak={handleAISpeak}
              isSessionActive={isSessionActive}
            />
            <ToolPanel
              sendClientEvent={sendClientEvent}
              sendTextMessage={sendTextMessage}
              events={events}
              isSessionActive={isSessionActive}
              isProcessing={isProcessing}
            />
          </div>
        </section>
      </main>
    </>
  );
}