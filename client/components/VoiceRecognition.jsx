import { useEffect, useRef, useState, forwardRef, useImperativeHandle } from "react";

// Simple icon components to avoid react-feather SSR issues
const MicIcon = ({ size = 16, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
    <line x1="12" y1="19" x2="12" y2="23"/>
    <line x1="8" y1="23" x2="16" y2="23"/>
  </svg>
);

const MicOffIcon = ({ size = 16, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <line x1="1" y1="1" x2="23" y2="23"/>
    <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"/>
    <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"/>
    <line x1="12" y1="19" x2="12" y2="23"/>
    <line x1="8" y1="23" x2="16" y2="23"/>
  </svg>
);

const Volume2Icon = ({ size = 16, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
  </svg>
);

const VolumeXIcon = ({ size = 16, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
    <line x1="23" y1="9" x2="17" y2="15"/>
    <line x1="17" y1="9" x2="23" y2="15"/>
  </svg>
);

const VoiceRecognition = forwardRef(({ onTranscript, onSpeak, isSessionActive }, ref) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [autoSpeak, setAutoSpeak] = useState(true);
  const recognitionRef = useRef(null);
  const synthesisRef = useRef(null);
  const continuousListeningRef = useRef(false);
  const isStartingRef = useRef(false);

  // Expose methods to parent component
  useImperativeHandle(ref, () => ({
    speak: (text) => speak(text),
    startListening: () => startListening(),
    stopListening: () => stopListening(),
    isSpeaking: () => isSpeaking,
    isListening: () => isListening
  }));

  useEffect(() => {
    // Kiểm tra hỗ trợ Web Speech API
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      console.error('Web Speech API không được hỗ trợ trong trình duyệt này');
      return;
    }

    // Khởi tạo Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    
    // Cấu hình cho real-time conversation
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = 'vi-VN'; // Tiếng Việt
    recognitionRef.current.maxAlternatives = 1;

    // Xử lý kết quả nhận dạng
    recognitionRef.current.onresult = (event) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      // Cập nhật interim transcript để hiển thị real-time
      if (interimTranscript) {
        setInterimTranscript(interimTranscript);
      }

      if (finalTranscript) {
        setTranscript(finalTranscript);
        setInterimTranscript("");
        // Chỉ gửi transcript khi session đang active
        if (isSessionActive) {
          onTranscript && onTranscript(finalTranscript);
        }
        
        // Tự động khởi động lại listening nếu đang ở chế độ continuous
        if (continuousListeningRef.current && isSessionActive) {
          setTimeout(() => {
            if (recognitionRef.current && !isListening && !isStartingRef.current) {
              startListening();
            }
          }, 100);
        }
      }
    };

    // Xử lý lỗi
    recognitionRef.current.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
      isStartingRef.current = false;
      
      // Chỉ thử khởi động lại nếu lỗi không phải là "aborted" hoặc "not-allowed"
      if (event.error !== 'aborted' && event.error !== 'not-allowed' && continuousListeningRef.current && isSessionActive) {
        setTimeout(() => {
          if (recognitionRef.current && !isStartingRef.current) {
            startListening();
          }
        }, 1000);
      }
    };

    // Xử lý kết thúc
    recognitionRef.current.onend = () => {
      console.log('Speech recognition ended');
      setIsListening(false);
      isStartingRef.current = false;
      
      // Tự động khởi động lại nếu đang ở chế độ continuous
      if (continuousListeningRef.current && isSessionActive) {
        setTimeout(() => {
          if (recognitionRef.current && !isStartingRef.current) {
            startListening();
          }
        }, 100);
      }
    };

    // Khởi tạo Speech Synthesis
    synthesisRef.current = window.speechSynthesis;

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (error) {
          console.log('Error stopping recognition during cleanup:', error);
        }
      }
    };
  }, [onTranscript, isSessionActive, isListening]);

  const startListening = () => {
    if (recognitionRef.current && isSessionActive && !isStartingRef.current) {
      try {
        isStartingRef.current = true;
        recognitionRef.current.start();
        setIsListening(true);
        setTranscript("");
        setInterimTranscript("");
        console.log('Speech recognition started');
      } catch (error) {
        console.error("Error starting speech recognition:", error);
        setIsListening(false);
        isStartingRef.current = false;
      }
    } else if (!isSessionActive) {
      console.log('Cannot start listening: session not active');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
        setIsListening(false);
        continuousListeningRef.current = false;
        isStartingRef.current = false;
        setTranscript("");
        setInterimTranscript("");
        console.log('Speech recognition stopped');
      } catch (error) {
        console.error("Error stopping speech recognition:", error);
        // Đảm bảo state được reset ngay cả khi có lỗi
        setIsListening(false);
        continuousListeningRef.current = false;
        isStartingRef.current = false;
      }
    }
  };

  const startContinuousListening = () => {
    continuousListeningRef.current = true;
    startListening();
  };

  const stopContinuousListening = () => {
    continuousListeningRef.current = false;
    stopListening();
  };

  const speak = (text) => {
    if (synthesisRef.current) {
      // Dừng phát âm hiện tại
      synthesisRef.current.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'vi-VN';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        // Tự động khởi động lại listening sau khi AI nói xong
        if (continuousListeningRef.current && isSessionActive) {
          setTimeout(() => {
            if (recognitionRef.current && !isListening && !isStartingRef.current) {
              startListening();
            }
          }, 500);
        }
      };
      utterance.onerror = () => setIsSpeaking(false);

      synthesisRef.current.speak(utterance);
    }
  };

  const toggleContinuousListening = () => {
    if (continuousListeningRef.current) {
      stopContinuousListening();
    } else {
      startContinuousListening();
    }
  };

  const toggleAutoSpeak = () => {
    setAutoSpeak(!autoSpeak);
  };

  // Tự động khởi động continuous listening khi session bắt đầu
  useEffect(() => {
    if (isSessionActive && !continuousListeningRef.current) {
      setTimeout(() => {
        startContinuousListening();
      }, 1000);
    } else if (!isSessionActive) {
      // Dừng hoàn toàn voice recognition khi session kết thúc
      stopContinuousListening();
      setTranscript("");
      setInterimTranscript("");
      setIsListening(false);
      continuousListeningRef.current = false;
      isStartingRef.current = false;
      
      // Dừng speech synthesis nếu đang phát
      if (synthesisRef.current) {
        synthesisRef.current.cancel();
        setIsSpeaking(false);
      }
    }
  }, [isSessionActive]);

  return (
    <div className="flex flex-col gap-4 p-4 border rounded-lg bg-white shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-800">Trò chuyện bằng giọng nói</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleAutoSpeak}
            className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm transition-colors ${
              autoSpeak 
                ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            title={autoSpeak ? "Tắt tự động phát âm" : "Bật tự động phát âm"}
          >
            {autoSpeak ? <Volume2Icon size={14} /> : <VolumeXIcon size={14} />}
            {autoSpeak ? "Tự động phát âm" : "Tắt phát âm"}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-center">
        <button
          onClick={toggleContinuousListening}
          disabled={!isSessionActive}
          className={`flex items-center gap-3 px-6 py-3 rounded-full transition-all transform hover:scale-105 ${
            continuousListeningRef.current 
              ? 'bg-red-500 text-white shadow-lg animate-pulse' 
              : isSessionActive
                ? 'bg-blue-500 text-white hover:bg-blue-600 shadow-md'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          {continuousListeningRef.current ? (
            <>
              <MicOffIcon size={20} />
              Dừng trò chuyện
            </>
          ) : (
            <>
              <MicIcon size={20} />
              Bắt đầu trò chuyện
            </>
          )}
        </button>
      </div>

      {continuousListeningRef.current && (
        <div className="flex items-center justify-center gap-2 text-green-600">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm">Đang lắng nghe...</span>
        </div>
      )}

      {(transcript || interimTranscript) && (
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-600 mb-2 font-medium">Bạn đang nói:</p>
          <p className="font-medium text-gray-800">
            {transcript}
            {interimTranscript && (
              <span className="text-gray-500 italic">
                {transcript && " "}{interimTranscript}...
              </span>
            )}
          </p>
        </div>
      )}

      {isSpeaking && (
        <div className="flex items-center justify-center gap-2 text-green-600">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm">AI đang trả lời...</span>
        </div>
      )}

      <div className="text-xs text-gray-500 text-center">
        {isSessionActive 
          ? "Phiên trò chuyện đang hoạt động" 
          : "Vui lòng bắt đầu phiên để trò chuyện"
        }
      </div>
    </div>
  );
});

export default VoiceRecognition; 