// Cấu hình API - Người dùng cần thêm API key của OpenRouter
const CONFIG = {
    OPENROUTER_API_KEY: '', // Thêm API key tại đây
    OPENROUTER_API_URL: 'https://openrouter.ai/api/v1',
    
    // Speech-to-Text models (Free tier) - Rotate between these for better availability
    STT_MODELS: [
        'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
        'fish-audio/transcribe-2-pro:free'
    ],
    CURRENT_STT_MODEL_INDEX: 0, // Will rotate on failures
    
    // General AI Assistant model (Free tier)
    AI_MODEL: 'openrouter/free', // Routes only to available free models
    
    // Endpoints
    CHAT_ENDPOINT: '/chat/completions',
    AUDIO_ENDPOINT: '/audio/transcriptions',
    
    // Retry configuration
    MAX_RETRIES: 2,
    RETRY_DELAY: 1000, // milliseconds
};

// Get current STT model (with rotation on failure)
function getCurrentSTTModel() {
    return CONFIG.STT_MODELS[CONFIG.CURRENT_STT_MODEL_INDEX];
}

// Rotate to next STT model
function rotateSTTModel() {
    CONFIG.CURRENT_STT_MODEL_INDEX = 
        (CONFIG.CURRENT_STT_MODEL_INDEX + 1) % CONFIG.STT_MODELS.length;
    console.log(`🔄 Switching to STT model: ${getCurrentSTTModel()}`);
}

// Kiểm tra API key
function checkApiKey() {
    if (!CONFIG.OPENROUTER_API_KEY) {
        console.warn('⚠️ Chưa cấu hình OPENROUTER_API_KEY trong file config.js');
        console.info('💡 Get your free API key at: https://openrouter.ai/keys');
        return false;
    }
    return true;
}

// Export for ES modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CONFIG, getCurrentSTTModel, rotateSTTModel, checkApiKey };
}
