export const stories = [
  {
    id: 'mia-and-the-little-cat',
    title: 'Mia and the Little Cat',
    titleTranslation: 'Mia và chú mèo nhỏ',
    cover: '🐱',
    scenes: [
      {
        illustration: '👧 🐱',
        english: 'Mia sees a little cat.',
        translation: 'Mia nhìn thấy một chú mèo nhỏ.',
      },
      {
        illustration: '🐱 ⚽',
        english: 'The cat finds a red ball.',
        translation: 'Chú mèo tìm thấy một quả bóng đỏ.',
      },
      {
        illustration: '👧 🐱 ⚽',
        english: 'Mia and the cat play together.',
        translation: 'Mia và chú mèo cùng chơi.',
      },
      {
        illustration: '👧 🐱 🏠 🌙',
        english: 'They go home before the moon comes out.',
        translation: 'Hai bạn về nhà trước khi mặt trăng xuất hiện.',
      },
    ],
    question: {
      prompt: 'What does the cat find?',
      promptTranslation: 'Chú mèo tìm thấy gì?',
      options: [
        { id: 'ball', word: 'a ball', translation: 'quả bóng', emoji: '⚽', correct: true },
        { id: 'book', word: 'a book', translation: 'quyển sách', emoji: '📚', correct: false },
        { id: 'tree', word: 'a tree', translation: 'cái cây', emoji: '🌳', correct: false },
      ],
    },
  },
  {
    id: 'bens-rainy-walk',
    title: "Ben's Rainy Walk",
    titleTranslation: 'Chuyến đi dưới mưa của Ben',
    cover: '☂️',
    scenes: [
      {
        illustration: '👦 ☁️',
        english: 'Ben sees a dark cloud.',
        translation: 'Ben nhìn thấy một đám mây đen.',
      },
      {
        illustration: '🌧️ 👦',
        english: 'Rain starts to fall.',
        translation: 'Mưa bắt đầu rơi.',
      },
      {
        illustration: '👦 ☂️',
        english: 'Ben opens his umbrella.',
        translation: 'Ben mở chiếc ô của mình.',
      },
      {
        illustration: '🌈 👦',
        english: 'Ben sees a bright rainbow.',
        translation: 'Ben nhìn thấy một chiếc cầu vồng rực rỡ.',
      },
    ],
    question: {
      prompt: 'What does Ben open?',
      promptTranslation: 'Ben mở thứ gì?',
      options: [
        { id: 'umbrella', word: 'an umbrella', translation: 'cái ô', emoji: '☂️', correct: true },
        { id: 'bag', word: 'a bag', translation: 'cái túi', emoji: '🎒', correct: false },
        { id: 'book', word: 'a book', translation: 'quyển sách', emoji: '📚', correct: false },
      ],
    },
  },
  {
    id: 'hungry-rabbit',
    title: 'The Hungry Rabbit',
    titleTranslation: 'Chú thỏ đói bụng',
    cover: '🐰',
    scenes: [
      {
        illustration: '🐰 🌿',
        english: 'A little rabbit is hungry.',
        translation: 'Một chú thỏ nhỏ đang đói bụng.',
      },
      {
        illustration: '🐰 🥕',
        english: 'It finds a crunchy carrot.',
        translation: 'Chú tìm thấy một củ cà rốt giòn.',
      },
      {
        illustration: '🐰 🥕',
        english: 'The rabbit eats the carrot.',
        translation: 'Chú thỏ ăn củ cà rốt.',
      },
      {
        illustration: '🐰 🌼',
        english: 'The happy rabbit smells a flower.',
        translation: 'Chú thỏ vui vẻ ngửi một bông hoa.',
      },
    ],
    question: {
      prompt: 'What does the rabbit eat?',
      promptTranslation: 'Chú thỏ ăn gì?',
      options: [
        { id: 'carrot', word: 'a carrot', translation: 'củ cà rốt', emoji: '🥕', correct: true },
        { id: 'cake', word: 'a cake', translation: 'bánh ngọt', emoji: '🍰', correct: false },
        { id: 'sandwich', word: 'a sandwich', translation: 'bánh mì kẹp', emoji: '🥪', correct: false },
      ],
    },
  },
]
