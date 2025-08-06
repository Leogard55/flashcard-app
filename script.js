const mockFlashcards = [
    {
        question: "What is the capital of France?",
        answer: "Paris"
    },
    {
        question: "What is 2 + 2?",
        answer: "4"
    },
    {
        question: "Who wrote 'Romeo and Juliet'?",
        answer: "William Shakespeare"
    },
    {
        question: "What is the largest planet in our solar system?",
        answer: "Jupiter"
    },
    {
        question: "What does HTML stand for?",
        answer: "HyperText Markup Language"
    },
    {
        question: "What is the chemical symbol for gold?",
        answer: "Au"
    },
    {
        question: "In what year did World War II end?",
        answer: "1945"
    },
    {
        question: "What is the square root of 64?",
        answer: "8"
    },
    {
        question: "Which programming language is known as the 'language of the web'?",
        answer: "JavaScript"
    },
    {
        question: "What is the smallest prime number?",
        answer: "2"
    }
];

class FlashcardApp {
    constructor() {
        this.cards = [...mockFlashcards];
        this.currentCardIndex = 0;
        this.isFlipped = false;
        this.correctCount = 0;
        this.wrongCount = 0;
        this.studiedCards = [];
        
        this.initializeElements();
        this.bindEvents();
        this.loadCard();
        this.updateStats();
    }

    initializeElements() {
        this.flashcard = document.getElementById('flashcard');
        this.questionText = document.getElementById('question-text');
        this.answerText = document.getElementById('answer-text');
        this.flipBtn = document.getElementById('flip-btn');
        this.answerButtons = document.getElementById('answer-buttons');
        this.correctBtn = document.getElementById('correct-btn');
        this.wrongBtn = document.getElementById('wrong-btn');
        this.nextBtn = document.getElementById('next-btn');
        this.cardCounter = document.getElementById('card-counter');
        this.score = document.getElementById('score');
        this.restartBtn = document.getElementById('restart-btn');
        this.shuffleBtn = document.getElementById('shuffle-btn');
        this.results = document.getElementById('results');
        this.finalScore = document.getElementById('final-score');
        this.studyAgainBtn = document.getElementById('study-again-btn');
        this.uploadBtn = document.getElementById('upload-btn');
        this.csvFileInput = document.getElementById('csv-file-input');
        this.fileStatus = document.getElementById('file-status');
    }

    bindEvents() {
        this.flashcard.addEventListener('click', () => this.flipCard());
        this.flipBtn.addEventListener('click', () => this.flipCard());
        this.correctBtn.addEventListener('click', () => this.markAnswer(true));
        this.wrongBtn.addEventListener('click', () => this.markAnswer(false));
        this.nextBtn.addEventListener('click', () => this.nextCard());
        this.restartBtn.addEventListener('click', () => this.restart());
        this.shuffleBtn.addEventListener('click', () => this.shuffle());
        this.studyAgainBtn.addEventListener('click', () => this.restart());
        this.uploadBtn.addEventListener('click', () => this.csvFileInput.click());
        this.csvFileInput.addEventListener('change', (e) => this.handleFileUpload(e));
    }

    handleFileUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
            this.fileStatus.textContent = 'Please select a CSV file';
            this.fileStatus.style.color = '#e17055';
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const csvData = e.target.result;
                const flashcards = this.parseCSV(csvData);
                
                if (flashcards.length === 0) {
                    this.fileStatus.textContent = 'No valid flashcards found in file';
                    this.fileStatus.style.color = '#e17055';
                    return;
                }

                this.cards = flashcards;
                this.restart();
                this.fileStatus.textContent = `Loaded ${flashcards.length} flashcards from ${file.name}`;
                this.fileStatus.style.color = '#00b894';
            } catch (error) {
                this.fileStatus.textContent = 'Error reading file';
                this.fileStatus.style.color = '#e17055';
                console.error('CSV parsing error:', error);
            }
        };
        
        reader.readAsText(file);
    }

    parseCSV(csvText) {
        const lines = csvText.trim().split('\n');
        const flashcards = [];
        
        // Skip header row (assumes first row is "question,answer")
        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            
            // Simple CSV parsing - handles quoted strings
            const matches = line.match(/^"([^"]*)","([^"]*)"$/) || line.match(/^([^,]*),(.*)$/);
            
            if (matches && matches[1] && matches[2]) {
                flashcards.push({
                    question: matches[1].trim(),
                    answer: matches[2].trim()
                });
            }
        }
        
        return flashcards;
    }

    loadCard() {
        if (this.currentCardIndex >= this.cards.length) {
            this.showResults();
            return;
        }

        const currentCard = this.cards[this.currentCardIndex];
        this.questionText.textContent = currentCard.question;
        this.answerText.textContent = currentCard.answer;
        
        this.isFlipped = false;
        this.flashcard.classList.remove('flipped');
        
        this.flipBtn.style.display = 'block';
        this.answerButtons.style.display = 'none';
        this.nextBtn.style.display = 'none';
        
        this.updateStats();
    }

    flipCard() {
        if (!this.isFlipped) {
            this.flashcard.classList.add('flipped');
            this.isFlipped = true;
            
            this.flipBtn.style.display = 'none';
            this.answerButtons.style.display = 'flex';
        }
    }

    markAnswer(isCorrect) {
        if (isCorrect) {
            this.correctCount++;
        } else {
            this.wrongCount++;
        }
        
        this.studiedCards.push({
            ...this.cards[this.currentCardIndex],
            correct: isCorrect
        });
        
        this.answerButtons.style.display = 'none';
        this.nextBtn.style.display = 'block';
        
        this.updateStats();
    }

    nextCard() {
        this.currentCardIndex++;
        this.loadCard();
    }

    updateStats() {
        const total = this.correctCount + this.wrongCount;
        this.cardCounter.textContent = `Card ${this.currentCardIndex + 1} of ${this.cards.length}`;
        this.score.textContent = `Score: ${this.correctCount}/${total}`;
    }

    shuffle() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
        this.restart();
    }

    restart() {
        this.currentCardIndex = 0;
        this.correctCount = 0;
        this.wrongCount = 0;
        this.studiedCards = [];
        this.results.style.display = 'none';
        document.querySelector('main').style.display = 'block';
        this.loadCard();
    }

    showResults() {
        const total = this.correctCount + this.wrongCount;
        const percentage = total > 0 ? Math.round((this.correctCount / total) * 100) : 0;
        
        this.finalScore.textContent = `Your Score: ${this.correctCount}/${total} (${percentage}%)`;
        
        document.querySelector('main').style.display = 'none';
        this.results.style.display = 'block';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new FlashcardApp();
});