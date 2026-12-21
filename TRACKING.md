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

### 🚀 Đang Thực Hiện (2026-12-21)
**Task 1: Setup Vue.js Project & Core Structure**
- [ ] Khởi tạo Vue 3 + Vite project
- [ ] Cài đặt dependencies (Vue Router, VueUse, Tailwind CSS)
- [ ] Tạo cấu trúc thư mục
- [ ] Cấu hình router (4 views: Home, Practice, Review, Stats)
- [ ] Setup layout và navigation bar thân thiện trẻ em

### 📋 Chờ Thực Hiện
- **Task 2**: Vocabulary Data & FlashCard Component
- **Task 3**: Backend-Ready State Management
- **Task 4**: Audio Recording Component
- **Task 5**: OpenRouter Service Layer
- **Task 6**: Text Similarity Algorithm
- **Task 7**: AI Feedback Service
- **Task 8**: Practice View - Complete Workflow
- **Task 9**: Review System - Auto-Save Wrong Words
- **Task 10**: Statistics View & Gamification
- **Task 11**: UI/UX Polish - Child-Friendly Design
- **Task 12**: Error Handling, Documentation & Phase 2 Prep

### ✅ Hoàn Thành
- [x] Lập kế hoạch chi tiết 2-phase strategy
- [x] Nghiên cứu kỹ thuật (OpenRouter API, Vue.js, Levenshtein Distance)
- [x] Thiết kế data structure backend-ready
- [x] Tạo file IMPLEMENTATION_PLAN.md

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
