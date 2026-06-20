const MAX_QUESTIONS = 40;
const statusEl = document.getElementById('status');
const quizEl = document.getElementById('quiz');
const questionTextEl = document.getElementById('question-text');
const optionsEl = document.getElementById('options');
const feedbackEl = document.getElementById('answer-feedback');
const nextButton = document.getElementById('next-button');
const restartButton = document.getElementById('restart-button');
const resultWindow = document.getElementById('result-window');
const resultTextEl = document.getElementById('result-text');
const resultRestartButton = document.getElementById('result-restart-button');
const currentNumberEl = document.getElementById('current-number');
const totalNumberEl = document.getElementById('total-number');

let allQuestions = [];
let quizQuestions = [];
let currentIndex = 0;
let answered = false;
let score = 0;

function shuffleArray(array) {
  return array
    .map((value) => ({ value, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ value }) => value);
}

function formatOptionLabel(key, text) {
  return `${key}: ${text}`;
}

function showStatus(message) {
  statusEl.textContent = message;
}

function showQuiz() {
  statusEl.classList.add('hidden');
  quizEl.classList.remove('hidden');
}

function updateProgress() {
  currentNumberEl.textContent = currentIndex + 1;
  totalNumberEl.textContent = quizQuestions.length;
}

function showFeedback(isCorrect, correctKey, correctText) {
  feedbackEl.classList.remove('hidden');
  feedbackEl.textContent = isCorrect
    ? `Correct! Answer: ${correctKey} — ${correctText}`
    : `Incorrect. Correct answer: ${correctKey} — ${correctText}`;
}

function clearFeedback() {
  feedbackEl.classList.add('hidden');
  feedbackEl.textContent = '';
}

function loadQuestion() {
  answered = false;
  nextButton.disabled = true;
  clearFeedback();

  const question = quizQuestions[currentIndex];
  questionTextEl.textContent = question.question;
  optionsEl.innerHTML = '';

  const optionKeys = Object.keys(question.options);

  optionKeys.forEach((key) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'option-button';
    button.textContent = formatOptionLabel(key, question.options[key]);
    button.dataset.optionKey = key;

    button.addEventListener('click', () => {
      if (answered) return;
      answered = true;
      evaluateAnswer(question, key, button);
    });

    optionsEl.appendChild(button);
  });

  updateProgress();
}

function evaluateAnswer(question, selectedKey, selectedButton) {
  const correctKey = question.correctAnswer;
  const correctText = question.options[correctKey] || 'Unknown';
  const isCorrect = selectedKey === correctKey;

  if (isCorrect) {
    score += 1;
  }

  Array.from(optionsEl.children).forEach((button) => {
    const isAnswer = button.dataset.optionKey === correctKey;
    button.disabled = true;
    button.classList.toggle('correct', isAnswer);

    if (!isCorrect && button.dataset.optionKey === selectedKey) {
      button.classList.add('incorrect');
    }
  });

  showFeedback(isCorrect, correctKey, correctText);

  if (currentIndex < quizQuestions.length - 1) {
    nextButton.disabled = false;
  } else {
    nextButton.disabled = true;
    showResult();
  }
}

function showResult() {
  quizEl.classList.add('hidden');
  resultWindow.classList.remove('hidden');
  resultTextEl.textContent = `You answered ${score} out of ${quizQuestions.length} correctly.`;
}

function nextQuestion() {
  if (currentIndex < quizQuestions.length - 1) {
    currentIndex += 1;
    loadQuestion();
  }

  if (currentIndex === quizQuestions.length - 1) {
    nextButton.disabled = true;
  }
}

function startQuiz() {
  quizQuestions = shuffleArray(allQuestions).slice(0, MAX_QUESTIONS);
  if (quizQuestions.length === 0) {
    showStatus('No questions available in the data file.');
    return;
  }

  currentIndex = 0;
  score = 0;
  answered = false;
  restartButton.classList.add('hidden');
  resultWindow.classList.add('hidden');
  showQuiz();
  loadQuestion();
}

function loadQuestions() {
  return fetch('./data/all_questions.json')
    .then((response) => {
      if (!response.ok) {
        throw new Error('Unable to fetch question data.');
      }
      return response.json();
    })
    .then((data) => {
      allQuestions = Array.isArray(data.questions) ? data.questions : [];
    });
}

nextButton.addEventListener('click', nextQuestion);
restartButton.addEventListener('click', startQuiz);
resultRestartButton.addEventListener('click', startQuiz);

loadQuestions()
  .then(() => {
    if (allQuestions.length === 0) {
      showStatus('Question file loaded, but no questions were found.');
      return;
    }
    startQuiz();
  })
  .catch((error) => {
    showStatus(`Error loading quiz: ${error.message}`);
  });
