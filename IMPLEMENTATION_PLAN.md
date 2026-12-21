# Implementation Plan - Trang Web Học Tiếng Anh Cho Bé 4-5 Tuổi (2-Phase Hybrid)

## Problem Statement
Xây dựng ứng dụng web tương tác giúp trẻ em 4-5 tuổi học tiếng Anh thông qua flashcard, phát âm và phản hồi AI. Ứng dụng cần ghi âm giọng nói của bé, so sánh với từ gốc, phân tích lỗi phát âm, và tự động lưu từ sai để ôn tập.

## Requirements

### Core Features
1. **OpenRouter API Integration**
   - Speech-to-text sử dụng Whisper model để nhận diện giọng nói
   - AI Assistant (GPT/Claude) để phân tích văn bản và đưa ra phản hồi về lỗi phát âm

2. **Phân tích phát âm**
   - So sánh giọng nói của bé với từ chuẩn
   - AI phân tích sự khác biệt và gợi ý cách sửa (dựa trên transcription)
   - Hiển thị feedback thân thiện cho trẻ

3. **Lưu trữ - 2 Phase Strategy**
   - **Phase 1 (MVP)**: LocalStorage với data structure backend-ready
   - **Phase 2**: Go + PostgreSQL + Docker với data migration

4. **Giao diện & UX**
   - Single Page Application với Vue.js
   - Chuyển đổi màn hình mượt mà
   - Màu sắc tươi sáng, thân thiện với trẻ em

5. **Gamification đơn giản**
   - Hệ thống điểm số
   - Động viên/khen ngợi sau mỗi lần thực hành
   - Hiển thị tiến độ học tập

## Background

### Nghiên cứu kỹ thuật

1. **OpenRouter API** (https://openrouter.ai/docs/guides/overview/multimodal/stt)
   - Endpoint: `/api/v1/audio/transcriptions` cho STT, `/api/v1/chat/completions` cho AI feedback
   - **STT Models (Free tier - Rotate)**: 
     - `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free`
     - `fish-audio/transcribe-2-pro:free`
   - **AI Assistant Model (Free tier)**: `openrouter/free` (chỉ định tuyến tới model miễn phí)
   - Input: base64-encoded audio hoặc multipart/form-data

2. **Hạn chế của LLM trong phân tích âm thanh**
   - LLM không thể phân tích phoneme trực tiếp từ audio
   - Giải pháp: Whisper transcribe → so sánh text → LLM phân tích & gợi ý

3. **Vue.js State Management**
   - Composition API với `ref`, `reactive`
   - VueUse library (`useStorage`) cho LocalStorage sync
   - Design pattern chuẩn bị cho backend integration

4. **Web Audio Recording**
   - `getUserMedia()` + `MediaRecorder` API
   - Convert Blob → base64 để upload

5. **Text Similarity Algorithm**
   - Levenshtein Distance cho so sánh từ ngắn
   - Normalize score 0-1

## Proposed Solution

### Data Structure (Backend-Ready từ Phase 1)

```javascript
{
  // User profile (Phase 1: single user, Phase 2: multi-user)
  user: {
    id: "uuid-v4",              // Ready for backend userId
    name: "Bé Hana",
    age: 5,
    createdAt: 1734753600000,
    totalWords: 20,
    learnedWords: 0,
    totalScore: 0,
    streak: 0,
    lastPracticeDate: "2026-12-21",
    syncStatus: "local"          // local | synced | pending
  },
  
  // Word attempts (fully backend-compatible)
  attempts: [
    {
      id: "uuid-v4",             // Primary key ready
      userId: "uuid-v4",         // Foreign key ready
      wordId: 1,
      word: "apple",
      transcription: "aple",
      similarity: 0.85,
      correct: false,
      feedback: "Bé phát âm gần đúng! Từ 'apple' có hai chữ 'p'...",
      audioUrl: null,            // Phase 2: S3/storage URL
      timestamp: 1734753600000,
      syncStatus: "local"
    }
  ],
  
  // Words to review
  reviewList: [
    {
      wordId: 1,
      addedAt: 1734753600000,
      attempts: 2,
      lastAttemptAt: 1734753700000
    }
  ],
  
  // Settings
  settings: {
    language: "vi",
    voiceSpeed: 1.0,
    difficultyLevel: "beginner",
    soundEffects: true
  },
  
  // Metadata for sync (Phase 2)
  _meta: {
    version: "1.0.0",
    lastSyncAt: null,
    pendingChanges: 0
  }
}
```

---

## PHASE 1: MVP Frontend (Current Plan)

### Task Breakdown

#### Task 1: Setup Vue.js Project & Core Structure
- **Objective**: Khởi tạo Vue 3 project với Vite, cấu hình cấu trúc thư mục và routing
- **Implementation**:
  - Cài đặt Vue 3 + Vite + Vue Router + VueUse
  - Tạo cấu trúc: `components/`, `views/`, `composables/`, `services/`, `utils/`, `data/`
  - Cấu hình router cho 4 views: Home, Practice, Review, Stats
  - Setup Tailwind CSS hoặc UnoCSS cho styling
  - Tạo layout với navigation bar thân thiện trẻ em
- **Test**: Router hoạt động, chuyển đổi giữa các view
- **Demo**: Ứng dụng chạy với 4 trang trống, navbar có icon dễ thương, màu sắc tươi sáng

---

#### Task 2: Vocabulary Data & FlashCard Component
- **Objective**: Xây dựng component flashcard hiển thị từ vựng với hình ảnh, translation
- **Implementation**:
  - Migrate `vocabulary.js` hiện có vào `data/vocabulary.js`
  - Build `FlashCard.vue`: emoji/icon, từ tiếng Anh, nghĩa tiếng Việt
  - Tích hợp Web Speech API cho text-to-speech
  - Animation lật card (flip effect)
  - Navigation: "Trước", "Tiếp theo", shuffle
- **Test**: Card hiển thị đúng, audio phát âm chuẩn, animation mượt
- **Demo**: Người dùng xem flashcard, bấm nghe từng từ, chuyển card

---

#### Task 3: Backend-Ready State Management
- **Objective**: Tạo composable store với data structure chuẩn bị cho backend
- **Implementation**:
  - `composables/useVocabulary.js`: quản lý danh sách từ
  - `composables/useUser.js`: user profile với userId, syncStatus
  - `composables/useProgress.js`: track progress
  - `composables/useAttempts.js`: lưu attempts với full metadata
  - Tích hợp VueUse `useStorage` với versioning
  - UUID generation cho tất cả records
  - Timestamp cho mọi thay đổi
  - `syncStatus` field sẵn sàng cho Phase 2
- **Test**: State sync với LocalStorage, reload giữ data, có UUID/timestamp
- **Demo**: Dev console hiển thị data structure chuẩn backend

---

#### Task 4: Audio Recording Component
- **Objective**: Xây dựng component ghi âm với UI thân thiện trẻ em
- **Implementation**:
  - `components/AudioRecorder.vue`
  - Request microphone permission với error handling
  - MediaRecorder: start/stop, dataavailable
  - Visual feedback: animation recording, countdown (3s)
  - Nút microphone lớn, màu sắc nổi bật
  - Playback preview audio
- **Test**: Ghi âm thành công, tạo Blob, playback hoạt động
- **Demo**: Bé bấm nút, thấy animation, nghe lại giọng mình

---

#### Task 5: OpenRouter Service Layer
- **Objective**: Tích hợp OpenRouter API (Whisper + LLM)
- **Implementation**:
  - Migrate `config.js` hiện có, thêm validation
  - `services/openrouter.js`:
    - `transcribeAudio(audioBlob)`: Whisper STT
    - `analyzePronunciation(targetWord, transcription, similarity)`: LLM feedback
  - Convert Blob → base64
  - Error handling: network, API errors, rate limits
  - Retry logic với exponential backoff
  - Loading states
- **Test**: Upload audio sample → transcription chính xác, feedback hợp lý
- **Demo**: Ghi âm "apple" → hiển thị "apple" + AI feedback

---

#### Task 6: Text Similarity Algorithm
- **Objective**: Implement Levenshtein Distance cho scoring
- **Implementation**:
  - `utils/textSimilarity.js`:
    - `calculateLevenshteinDistance(str1, str2)`
    - `getSimilarityScore(str1, str2)`: normalize 0-1
    - `isPronunciationCorrect(transcription, target, threshold)`
  - Case-insensitive, trim whitespace
  - Handle edge cases: empty strings, special characters
- **Test**: Unit tests với nhiều test cases
- **Demo**: Console log similarity scores

---

#### Task 7: AI Feedback Service
- **Objective**: Prompt engineering cho feedback thân thiện trẻ em
- **Implementation**:
  - `services/aiFeedback.js`
  - Prompt: "Bạn là giáo viên dạy tiếng Anh cho trẻ 4-5 tuổi..."
  - System prompt yêu cầu:
    - Ngôn ngữ đơn giản, vui vẻ
    - Khen ngợi trước, gợi ý sau
    - Phân tích lỗi cụ thể (thiếu âm, nhầm âm)
    - Hướng dẫn phát âm đúng
  - Fallback messages khi API fail
  - Cache responses để giảm API calls
- **Test**: Nhiều test cases với các loại lỗi khác nhau
- **Demo**: Hiển thị feedback đa dạng, phù hợp trẻ em

---

#### Task 8: Practice View - Complete Workflow
- **Objective**: Tích hợp tất cả thành flow luyện phát âm hoàn chỉnh
- **Implementation**:
  - `views/PracticeView.vue`
  - Flow: hiển thị từ → phát âm chuẩn → ghi âm → transcribe → analyze → feedback
  - State machine: idle → listening → recording → processing → analyzing → result
  - Loading states mỗi bước
  - Error recovery
  - Hiển thị: điểm số, feedback, nút "Thử lại"/"Tiếp theo"
  - Lưu attempt với full metadata
- **Test**: End-to-end flow, data lưu đúng
- **Demo**: Thực hành 1 từ hoàn chỉnh, nhận feedback

---

#### Task 9: Review System - Auto-Save Wrong Words
- **Objective**: Tự động lưu từ sai và xây dựng chế độ ôn tập
- **Implementation**:
  - Logic trong `useAttempts.js`: điểm phát âm < 8/10 → add to reviewList
  - `views/ReviewView.vue`: hiển thị từ cần ôn
  - Filter words, track số lần attempt
  - Remove logic: đúng 2 lần liên tiếp → xóa khỏi review
  - Progress indicator trong review mode
  - Reuse Practice workflow
- **Test**: Từ sai tự động vào review, xóa được sau khi đúng
- **Demo**: Ôn tập từ đã sai, danh sách cập nhật real-time

---

#### Task 10: Statistics View & Gamification
- **Objective**: Hiển thị stats và động viên người dùng
- **Implementation**:
  - `views/StatsView.vue`
  - Metrics: tổng từ học, đúng/sai, điểm TB, streak
  - Charts: progress bar, pie chart (đúng/sai)
  - Badges: "Học 5 từ", "Phát âm đúng 10 lần", "Streak 3 ngày"
  - Animation khi đạt milestone
  - Lời động viên random: "Tuyệt vời!", "Bé giỏi quá!"
  - History: danh sách attempts gần đây
- **Test**: Stats cập nhật đúng
- **Demo**: Xem stats, nhận badge, thấy tiến độ rõ ràng

---

#### Task 11: UI/UX Polish - Child-Friendly Design
- **Objective**: Hoàn thiện giao diện thân thiện trẻ em
- **Implementation**:
  - Design system: 
    - Màu sắc: primary (xanh dương), success (xanh lá), warning (vàng), error (đỏ)
    - Typography: font lớn, dễ đọc (Quicksand, Poppins)
    - Icons: emoji + icon libraries
  - Components:
    - Buttons lớn, rounded corners
    - Cards với shadow, hover effects
    - Loading spinners vui nhộn
  - Animations: transitions, celebrate effects
  - Responsive: mobile-first, tablet/desktop
  - Accessibility: ARIA labels, keyboard nav
  - Sound effects (optional): đúng/sai sounds
- **Test**: UI test trên devices, accessibility audit
- **Demo**: Ứng dụng hoàn chỉnh, đẹp, dễ dùng

---

#### Task 12: Error Handling, Documentation & Phase 2 Prep
- **Objective**: Production-ready MVP và chuẩn bị Phase 2
- **Implementation**:
  - Error handling:
    - Microphone permission denied
    - Network offline
    - API failures (Whisper, LLM)
    - Browser compatibility
  - User-friendly messages cho trẻ em
  - Fallback modes: local-only khi API fail
  - Documentation:
    - `README.md`: setup, run, deploy
    - `API_SETUP.md`: hướng dẫn config OpenRouter key
    - `USER_GUIDE.md`: hướng dẫn sử dụng
    - `PHASE2_REQUIREMENTS.md`: requirements cho backend
  - Data export utility: export LocalStorage → JSON (chuẩn bị migration)
  - Logging/analytics hooks (sẵn sàng tích hợp Phase 2)
- **Test**: Simulate errors, kiểm tra messages
- **Demo**: Production-ready MVP với full documentation

---

## PHASE 2: Backend Enhancement (Future Plan)

**Sẽ được lập kế hoạch chi tiết sau khi Phase 1 hoàn thành và thu thập feedback**

### Planned Components

1. **Go Backend API**
   - Gin framework cho REST API
   - JWT authentication
   - Handlers: User, Progress, Attempts, Vocabulary
   - Middleware: Auth, CORS, Rate limiting
   - Repository pattern cho database access

2. **PostgreSQL Database**
   - Schema design dựa trên data structure Phase 1
   - Migrations với golang-migrate
   - Indexes cho performance
   - Backup strategy

3. **Data Migration**
   - Migration tool: LocalStorage → PostgreSQL
   - Preserve all history
   - Conflict resolution
   - Rollback capability

4. **New Features**
   - Parent dashboard
   - Multi-user support
   - Cross-device sync
   - Advanced analytics
   - Audio storage (S3-compatible)

5. **Docker & Deployment**
   - Dockerfile cho Go API
   - Docker Compose: app + database + nginx
   - Environment configuration
   - CI/CD pipeline
   - Production deployment guide

**Estimated Time:** 10-15 days after Phase 1 completion

---

## Summary

**Phase 1 (Current):**
- **Duration**: 6-10 days
- **Output**: Fully functional MVP với LocalStorage
- **Value**: Validate idea, thu thập feedback, demo với users

**Phase 2 (Future):**
- **Duration**: 10-15 days
- **Output**: Production-ready với Go + PostgreSQL + Docker
- **Value**: Scale, multi-user, data persistence, parent features

**Tech Stack:**
- **Frontend**: Vue 3, Vite, Vue Router, VueUse, Tailwind CSS
- **APIs**: OpenRouter (Whisper, GPT/Claude)
- **Phase 1 Storage**: LocalStorage
- **Phase 2 Backend**: Go (Gin), PostgreSQL, Docker
- **Phase 2 Infra**: Nginx, Docker Compose
