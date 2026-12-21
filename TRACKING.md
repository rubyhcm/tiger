# Dự Án: Trang Web Học Tiếng Anh Cho Bé 4-5 Tuổi

## Mô Tả Dự Án
Ứng dụng web tương tác giúp trẻ em 4-5 tuổi học tiếng Anh thông qua flashcard, phát âm và phản hồi AI. Triển khai theo chiến lược 2-phase: MVP frontend-first, sau đó mở rộng với Go + PostgreSQL + Docker.

## Chiến Lược Triển Khai
**Phase 1 (Current - 6-10 days):** MVP Frontend với Vue.js + LocalStorage (backend-ready data structure)
**Phase 2 (Future - 10-15 days):** Go Backend + PostgreSQL + Docker + Data Migration

## Yêu Cầu Chính
- [ ] **Phase 1**: Hệ thống flashcard với Vue.js
- [ ] **Phase 1**: Phát âm từ vựng (Web Speech API)
- [ ] **Phase 1**: Ghi âm và nhận diện giọng nói (MediaRecorder + Whisper)
- [ ] **Phase 1**: AI feedback chi tiết về lỗi phát âm (GPT/Claude)
- [ ] **Phase 1**: Chấm điểm tự động (Levenshtein Distance)
- [ ] **Phase 1**: Tự động lưu từ sai để ôn tập
- [ ] **Phase 1**: Giao diện thân thiện trẻ em với gamification đơn giản
- [ ] **Phase 2**: Go Backend API với Gin framework
- [ ] **Phase 2**: PostgreSQL database với migrations
- [ ] **Phase 2**: Docker containerization
- [ ] **Phase 2**: Parent dashboard và multi-user support

## Công Nghệ Sử Dụng

### Phase 1 (MVP)
- **Frontend**: Vue 3, Vite, Vue Router, VueUse, Tailwind CSS
- **APIs**: OpenRouter (Whisper STT, GPT/Claude for AI feedback)
- **Storage**: LocalStorage (backend-ready structure)
- **Browser APIs**: Web Speech API, MediaRecorder

### Phase 2 (Full-Stack)
- **Backend**: Go, Gin framework
- **Database**: PostgreSQL, golang-migrate
- **Infrastructure**: Docker, Docker Compose, Nginx
- **Storage**: S3-compatible object storage

## Cấu Trúc Dự Án

### Phase 1 Structure
```
tiger/
├── src/
│   ├── components/      # Vue components
│   ├── views/          # Page views (Home, Practice, Review, Stats)
│   ├── composables/    # State management (backend-ready)
│   ├── services/       # API services (OpenRouter)
│   ├── utils/          # Utilities (text similarity, etc.)
│   └── data/           # Vocabulary data
├── public/             # Static assets
├── config.js           # API configuration
├── vocabulary.js       # Legacy (will migrate)
├── TRACKING.md         # This file
├── IMPLEMENTATION_PLAN.md  # Detailed plan
└── package.json        # Dependencies

```

## Tiến Độ Phase 1

### ✅ Đã hoàn thành
- [x] **Task 1:** Vue 3/Vite, router cho 4 trang, layout responsive và điều hướng.
- [x] **Task 2:** 20 từ vựng, flashcard, lật nghĩa, nghe phát âm, chuyển/xáo thẻ.
- [x] **Task 3:** LocalStorage versioned, user/attempt UUID, timestamp, sync metadata.
- [x] **Task 4:** Ghi âm MediaRecorder, giới hạn 10 giây, playback và xử lý quyền micro.
- [x] **Task 5:** Dịch vụ OpenRouter cho transcription và phản hồi AI; khóa API cấu hình bằng biến môi trường. Retry đổi model khi transcription lỗi.
- [x] **Task 6:** Levenshtein similarity và kiểm tra unit test.
- [x] **Task 7:** Feedback thân thiện với fallback khi chưa cấu hình API.
- [x] **Task 8:** Luồng luyện từ, chấm điểm, lưu attempt và xử lý lỗi.
- [x] **Task 9:** Tự thêm từ sai vào ôn tập, xóa sau hai lần đúng liên tiếp.
- [x] **Task 10:** Thống kê, tiến độ, huy hiệu, lịch sử, xuất JSON và xóa dữ liệu có xác nhận.
- [x] **Task 11:** Thiết kế responsive, focus states, reduced-motion và giao diện tiếng Việt.
- [ ] **Task 12:** Cần kiểm tra quyền micro/API trên thiết bị thật và hoàn thiện tài liệu Phase 2; backend Phase 2 chưa triển khai.

### ✅ Tài liệu nền
- [x] Lập kế hoạch chi tiết 2-phase strategy.
- [x] Thiết kế data structure backend-ready.
- [x] Hướng dẫn chạy ứng dụng và cấu hình API trong `app/README.md`.

## Ghi Chú Kỹ Thuật

### OpenRouter API
- Endpoint STT: `/api/v1/audio/transcriptions`
- **STT Models (Free tier - with rotation)**:
  - Primary: `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free`
  - Fallback: `fish-audio/transcribe-2-pro:free`
- **AI Feedback Model (Free tier)**: `openrouter/auto` (auto-selects best free model)
- Input: base64-encoded audio hoặc multipart/form-data
- Strategy: Rotate giữa các STT model khi gặp lỗi để tối ưu availability

### Data Structure
- Backend-ready từ Phase 1: UUID, timestamps, syncStatus fields
- LocalStorage design cho dễ dàng migrate sang PostgreSQL
- Schema đã thiết kế sẵn trong IMPLEMENTATION_PLAN.md

### Hạn Chế Hiện Tại
- LLM không phân tích phoneme trực tiếp từ audio (chỉ phân tích text-based)
- Phase 1 chỉ support single user (multi-user trong Phase 2)
- LocalStorage không sync cross-device (Phase 2 sẽ có backend sync)

## Tài Liệu Tham Khảo
- [OpenRouter API Docs](https://openrouter.ai/docs/guides/overview/multimodal/stt)
- [Vue 3 Documentation](https://vuejs.org/)
- [VueUse Documentation](https://vueuse.org/)
- Chi tiết đầy đủ trong `IMPLEMENTATION_PLAN.md`
