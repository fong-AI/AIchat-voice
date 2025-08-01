# Real-time Voice AI Conversation với Gemini

Một ứng dụng trò chuyện real-time với AI Gemini sử dụng giọng nói và text, tạo trải nghiệm trò chuyện tự nhiên như với một người bạn.

## 🚀 Tính năng

- **Real-time Voice Recognition**: Nhận dạng giọng nói tiếng Việt real-time
- **Continuous Conversation**: Trò chuyện liên tục không ngắt quãng
- **Voice Synthesis**: AI trả lời bằng giọng nói tự nhiên
- **Text Input**: Hỗ trợ nhập text song song với voice
- **Modern UI**: Giao diện đẹp và thân thiện với người dùng
- **Session Management**: Quản lý phiên trò chuyện
- **Gemini AI Integration**: Tích hợp với Google Gemini AI

## 🛠️ Công nghệ sử dụng

- **Frontend**: React, Vite, Tailwind CSS
- **Voice Recognition**: Web Speech API
- **Voice Synthesis**: Speech Synthesis API
- **Backend**: Express.js
- **AI Model**: Google Gemini Pro
- **Real-time**: WebRTC (cho tương lai)

## 📦 Cài đặt

1. Clone repository:
```bash
git clone <repository-url>
cd openai-realtime-console
```

2. Cài đặt dependencies:
```bash
npm install
```

3. Tạo file `.env` với Gemini API key:
```env
# Lấy API key từ: https://makersuite.google.com/app/apikey
GEMINI_API_KEY=your_gemini_api_key_here
PORT=3001
```

4. Chạy ứng dụng:
```bash
npm run dev
```

Ứng dụng sẽ chạy tại `http://localhost:3001`

## 🔑 Cấu hình Gemini API

1. Truy cập [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Tạo API key mới
3. Copy API key vào file `.env`
4. Khởi động lại server

## 🎯 Cách sử dụng

### Bắt đầu trò chuyện

1. **Khởi động phiên**: Nhấn nút "Bắt đầu trò chuyện" để bắt đầu phiên
2. **Voice Mode**: 
   - Nhấn "Bắt đầu trò chuyện" trong panel bên phải
   - Nói chuyện tự nhiên với Gemini AI
   - AI sẽ tự động trả lời bằng giọng nói
3. **Text Mode**: 
   - Nhập tin nhắn trong ô input ở dưới
   - Nhấn Enter hoặc nút "Gửi"
4. **Dừng phiên**: Nhấn "Dừng" để kết thúc phiên

### Tính năng Voice

- **Continuous Listening**: Tự động lắng nghe liên tục
- **Real-time Transcript**: Hiển thị text được nhận dạng real-time
- **Auto-speak**: AI tự động phát âm trả lời
- **Interim Results**: Hiển thị kết quả nhận dạng tạm thời

### Giao diện

- **Event Log**: Hiển thị lịch sử trò chuyện với màu sắc phân biệt
- **Voice Panel**: Điều khiển voice recognition và synthesis
- **Tool Panel**: Các công cụ bổ sung
- **Session Controls**: Quản lý phiên trò chuyện

## 🔧 Cấu hình

### Voice Recognition
- Ngôn ngữ: Tiếng Việt (`vi-VN`)
- Continuous mode: Bật
- Interim results: Bật
- Auto-restart: Tự động khởi động lại khi kết thúc

### Voice Synthesis
- Ngôn ngữ: Tiếng Việt (`vi-VN`)
- Rate: 1.0 (tốc độ bình thường)
- Pitch: 1.0 (cao độ bình thường)
- Volume: 1.0 (âm lượng tối đa)

### Gemini AI
- Model: gemini-pro
- Temperature: 0.7 (cân bằng sáng tạo và chính xác)
- Max tokens: 200 (trả lời ngắn gọn)
- Language: Tiếng Việt

## 🚧 Phát triển tương lai

- [ ] WebRTC cho streaming audio real-time
- [ ] Multi-language support
- [ ] Voice emotion detection
- [ ] Conversation history persistence
- [ ] Custom voice models
- [ ] Mobile app version
- [ ] Streaming responses
- [ ] Context memory

## 📝 Lưu ý

- Cần microphone để sử dụng voice features
- Trình duyệt phải hỗ trợ Web Speech API
- HTTPS được khuyến nghị cho production
- Cần quyền truy cập microphone
- Cần Gemini API key để sử dụng AI features

## 🤝 Đóng góp

Mọi đóng góp đều được chào đón! Vui lòng:

1. Fork repository
2. Tạo feature branch
3. Commit changes
4. Push to branch
5. Tạo Pull Request

## 📄 License

MIT License - xem file LICENSE để biết thêm chi tiết.
