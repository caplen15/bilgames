(function(){
    const landing = document.getElementById('landingOverlay');
    const gameCodeForm = document.getElementById('gameCodeForm');
    const gameCodeInput = document.getElementById('gameCodeInput');
    const gameCodeMsg = document.getElementById('gameCodeMsg');
    const mainArea = document.getElementById('mainArea');
    const keyRow = document.getElementById('keyRow');
    const bgMusic = document.getElementById('bgMusic');
    const quizModal = document.getElementById('quizModal');
    const quizTitle = document.getElementById('quizTitle');
    const quizQuestion = document.getElementById('quizQuestion');
    const quizForm = document.getElementById('quizForm');
    const inputContainer = document.getElementById('inputContainer');
    const quizMsg = document.getElementById('quizMsg');
    const currentKeyInput = document.getElementById('currentKey');
    const cardHint = document.getElementById('cardHint');
    const cards = document.querySelectorAll('.card');
    const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

    let collected = 0;
    let currentSession = null;

    // ===== GAME SESSIONS DATABASE =====
    const gameSessions = {
        'KAMUSAYANGAKUGA': {
            id: 1,
            title: 'Game Session 1',
            cardTitle: 'Kartu Rahasia',
            cardImage: 'images/kartu1.jpeg',
            keys: 3,
            quizzes: {
                '1': { question: 'Kapan tanggal jadian kita??', type: 'date', answer: '2024-11-11' },
                '2': { question: 'Apa sambal favorit mas?', type: 'text', answer: 'matah' },
                '3': { question: 'Apa minuman favorit mas?', type: 'text', answer: 'kopi' }
            }
        },
        'TOPUPNOMERSATU': {
            id: 2,
            title: 'Game Session 2',
            cardTitle: 'Kartu Spesial',
            cardImage: 'images/kartu2.jpeg',
            keys: 6,
            quizzes: {
                '1': { question: 'Siapa hero yang berasal dari laut selatan', type: 'text', answer: 'kadita' },
                '2': { question: '"Harapan akan tetap ada, bahkan ketika semuanya terasa menyedihkan", suara hero apakah itu?', type: 'text', answer: 'vexana' },
                '3': { question: 'Apa nama skin zodiac Odette?', type: 'text', answer: 'virgo' },
                '4': { question: 'Berapa total skin ML yang abil punya?', type: 'number', answer: '154' },
                '5': { question: 'Milik hero siapakah skin "Fluffy Dream"', type: 'text', answer: 'floryn' },
                '6': { question: 'Ada berapa hero abil yang sudah pernah masuk peringkat Kota?', type: 'number', answer: '4' }
            }
        },
        'ABILDANMAS': {
            id: 3,
            title: 'Game Session 3 - Word Puzzle',
            cardTitle: 'Kartu Rahasia',
            cardImage: 'images/kartu3.jpeg',
            gameType: 'wordpuzzle',
            wordPuzzle: {
                grid: [
                    ['S', 'D', 'I', 'S', 'R', 'Q', 'J', 'A', 'D', 'A'],
                    ['O', 'J', 'L', 'E', 'H', 'T', 'O', 'O', 'Q', 'W'],
                    ['F', 'E', 'M', 'L', 'U', 'Y', 'U', 'O', 'W', 'S'],
                    ['U', 'S', 'X', 'A', 'K', 'A', 'N', 'F', 'A', 'C'],
                    ['L', 'A', 'T', 'L', 'G', 'K', 'L', 'I', 'N', 'K'],
                    ['I', 'Y', 'B', 'U', 'A', 'T', 'P', 'I', 'K', 'L'],
                    ['A', 'A', 'F', 'L', 'T', 'T', 'K', 'I', 'A', 'N'],
                    ['S', 'N', 'I', 'H', 'Y', 'S', 'L', 'D', 'B', 'D'],
                    ['E', 'G', 'T', 'A', 'O', 'A', 'P', 'S', 'I', 'C'],
                    ['O', 'I', 'A', 'L', 'M', 'A', 'S', 'O', 'L', 'Z']
                ],
                words: [
                    { word: 'SELALU', row: 0, col: 3, direction: 'vertical', length: 6 },
                    { word: 'AKAN', row: 3, col: 3, direction: 'horizontal', length: 4 },
                    { word: 'BUAT', row: 5, col: 2, direction: 'horizontal', length: 4 },
                    { word: 'SAYANG', row: 3, col: 1, direction: 'vertical', length: 6 },
                    { word: 'ABIL', row: 6, col: 8, direction: 'vertical', length: 4 },
                    { word: 'ADA', row: 0, col: 7, direction: 'horizontal', length: 3 },
                    { word: 'MAS', row: 9, col: 4, direction: 'horizontal', length: 3 }
                ],
                correctSentence: 'MAS AKAN SELALU ADA BUAT ABIL SAYANG'
            }
        }
    };

    if(isTouch){ cards.forEach(c => c.classList.add('no-hover')) }

    // Validate game code
    gameCodeForm.addEventListener('submit', function(e){
        e.preventDefault();
        const code = gameCodeInput.value.trim().toUpperCase();
        if(!gameSessions[code]){
            gameCodeMsg.textContent = 'Kode game tidak valid!';
            return;
        }
        currentSession = gameSessions[code];
        collected = 0;
        // update card display
        document.querySelector('.card.locked h3').textContent = currentSession.cardTitle;
        document.getElementById('cardBackImg').src = currentSession.cardImage;
        
        // hide landing, show game
        landing.style.display = 'none';
        mainArea.classList.remove('hidden');
        // play music
        if(bgMusic){ bgMusic.play().catch(err => console.log('Audio autoplay blocked:', err)); }
        
        // Check apakah session 3 (word puzzle) atau session 1&2 (kunci)
        if(currentSession.gameType === 'wordpuzzle'){
            // Session 3: Word Puzzle
            cardHint.textContent = 'Kartu terkunci — selesaikan word puzzle untuk membuka';
            initWordPuzzle();
        } else {
            // Session 1 & 2: Kunci-based
            cardHint.textContent = 'Kartu terkunci — kumpulkan ' + currentSession.keys + ' kunci untuk membuka';
            
            // dynamically generate keys based on session
            keyRow.innerHTML = '';
            for(let i = 1; i <= currentSession.keys; i++){
                const keyEl = document.createElement('div');
                keyEl.className = 'key';
                keyEl.setAttribute('data-key', i);
                keyEl.setAttribute('tabindex', '0');
                keyEl.setAttribute('role', 'button');
                keyEl.setAttribute('aria-label', 'Kunci ' + i);
                keyEl.innerHTML = '<div class="icon">🔒</div><div class="label">Kunci ' + i + '</div>';
                keyEl.addEventListener('click', () => openQuizForKey(i));
                keyEl.addEventListener('keydown', (e) => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openQuizForKey(i); } });
                keyRow.appendChild(keyEl);
            }
            
            // show keys animation
            if(keyRow){ 
                keyRow.style.opacity = 0; keyRow.style.transform = 'translateY(8px)';
                requestAnimationFrame(()=>{ keyRow.style.transition = 'all .5s cubic-bezier(.2,.9,.2,1)'; keyRow.style.opacity = 1; keyRow.style.transform = 'translateY(0)'; });
            }
        }
    });


    // Open quiz for a specific key
    function openQuizForKey(key){
        if(!currentSession) return;
        const keyEl = document.querySelector('.key[data-key="'+key+'"]');
        if(!keyEl || keyEl.classList.contains('collected')) return;
        currentKeyInput.value = key;
        const data = currentSession.quizzes[key];
        quizTitle.textContent = 'Kuis — Kunci ' + key;
        quizQuestion.textContent = data.question;
        // create input based on type
        const inputHTML = data.type === 'date' 
            ? '<input id="answerInput" type="date" aria-label="Jawaban" required>'
            : '<input id="answerInput" type="text" aria-label="Jawaban" placeholder="Ketik jawaban..." required>';
        inputContainer.innerHTML = inputHTML;
        const ai = document.getElementById('answerInput');
        quizMsg.textContent = '';
        quizModal.style.display = 'flex';
        quizModal.setAttribute('aria-hidden','false');
        ai.focus();
    }

    // submit answer
    quizForm.addEventListener('submit', function(e){
        e.preventDefault();
        if(!currentSession) return;
        const key = currentKeyInput.value;
        const input = document.getElementById('answerInput');
        if(!input || !input.value){ quizMsg.textContent = 'Masukkan jawaban dulu'; return }
        
        const data = currentSession.quizzes[key];
        let isCorrect = false;
        
        // validate based on type
        if(data.type === 'date'){
            isCorrect = input.value === data.answer;
        } else {
            // text: case-insensitive
            isCorrect = input.value.toLowerCase().trim() === data.answer.toLowerCase();
        }
        
        if(isCorrect){
            quizMsg.textContent = 'Benar! Kunci diperoleh.';
            quizMsg.style.color = '#34d399';
            const keyEl = document.querySelector('.key[data-key="'+key+'"]');
            if(keyEl && !keyEl.classList.contains('collected')){
                keyEl.classList.add('collected');
                keyEl.querySelector('.icon').textContent = '🔑';
                collected++;
            }
            setTimeout(()=>{ quizModal.style.display = 'none'; quizModal.setAttribute('aria-hidden','true'); quizMsg.textContent = ''; }, 700);

            if(collected >= currentSession.keys){
                // unlock all cards
                cards.forEach(c => c.classList.remove('locked'));
                const main = document.getElementById('mainCard');
                if(main){
                    // dramatic reveal
                    main.classList.add('flipped');
                    main.setAttribute('aria-pressed','true');
                    setTimeout(()=>{ main.classList.remove('flipped'); main.setAttribute('aria-pressed','false'); }, 1200);
                }
            }
        } else {
            quizMsg.textContent = 'Coba lagi';
            quizMsg.style.color = '#f87171';
        }
    });

    // card toggle — hanya bisa flip jika n kunci terkumpul (sesuai session)
    function toggle(e){
        if(!currentSession) return;
        const card = e.currentTarget;
        
        // Untuk session 3 (word puzzle) - cek apakah puzzle sudah selesai
        if(currentSession.gameType === 'wordpuzzle'){
            if(collected < 1){  // collected = 1 hanya setelah puzzle selesai
                card.classList.add('shake');
                setTimeout(()=>{ card.classList.remove('shake'); }, 400);
                
                const warning = document.createElement('div');
                warning.className = 'card-warning';
                warning.textContent = 'Selesaikan word puzzle terlebih dahulu!';
                document.body.appendChild(warning);
                setTimeout(()=>{ warning.remove(); }, 1000);
                return;
            }
        } else {
            // cek jika semua kunci sudah terkumpul (untuk session 1 & 2)
            if(collected < currentSession.keys){
                // shake animation
                card.classList.add('shake');
                setTimeout(()=>{ card.classList.remove('shake'); }, 400);
                
                // warning message
                const remain = currentSession.keys - collected;
                const msg = remain === 1 ? 'Masih kurang 1 kunci untuk membuka' : ('Harus mendapatkan ' + currentSession.keys + ' kunci untuk membuka kartu ini');
                const warning = document.createElement('div');
                warning.className = 'card-warning';
                warning.textContent = msg;
                document.body.appendChild(warning);
                setTimeout(()=>{ warning.remove(); }, 1000);
                return;
            }
        }
        
        const flipped = card.classList.toggle('flipped');
        card.setAttribute('aria-pressed', flipped ? 'true' : 'false');
    }

    cards.forEach(card => {
        card.addEventListener('click', toggle);
        card.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); toggle.call(this, e) } });
    });

    // ===== WORD PUZZLE LOGIC (SESSION 3) =====
    let wordPuzzleState = { foundWords: new Set(), selectedCells: [], startCell: null, isSelecting: false };
    const wordPuzzleModal = document.getElementById('wordPuzzleModal');
    const wordGridContainer = document.getElementById('wordGrid');
    const submitSentenceBtn = document.getElementById('submitSentenceBtn');
    const puzzleMsg = document.getElementById('puzzleMsg');

    function initWordPuzzle(){
        if(!currentSession || currentSession.gameType !== 'wordpuzzle') return;
        
        wordPuzzleState = { foundWords: new Set(), selectedCells: [], startCell: null, isSelecting: false };
        wordGridContainer.innerHTML = '';
        puzzleMsg.textContent = '';
        
        const puzzle = currentSession.wordPuzzle;
        const grid = puzzle.grid;
        
        // Create word grid UI
        grid.forEach((row, rowIdx) => {
            row.forEach((letter, colIdx) => {
                const cell = document.createElement('div');
                cell.className = 'word-cell';
                cell.textContent = letter;
                cell.setAttribute('data-row', rowIdx);
                cell.setAttribute('data-col', colIdx);
                cell.addEventListener('mousedown', (e) => startSelection(e, rowIdx, colIdx));
                cell.addEventListener('mouseover', (e) => continueSelection(e, rowIdx, colIdx));
                cell.addEventListener('mouseup', endSelection);
                cell.addEventListener('touchstart', (e) => {e.preventDefault(); startSelection(e, rowIdx, colIdx);}, false);
                wordGridContainer.appendChild(cell);
            });
        });
        
        // Handle touchmove on the grid container to track touch across cells
        wordGridContainer.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if(!wordPuzzleState.isSelecting) return;
            
            const touch = e.touches[0];
            const element = document.elementFromPoint(touch.clientX, touch.clientY);
            
            if(element && element.classList.contains('word-cell')){
                const row = parseInt(element.getAttribute('data-row'));
                const col = parseInt(element.getAttribute('data-col'));
                continueSelection(e, row, col);
            }
        }, false);
        
        // Handle touchend
        wordGridContainer.addEventListener('touchend', (e) => {
            e.preventDefault();
            endSelection();
        }, false);
        
        wordPuzzleModal.style.display = 'flex';
        wordPuzzleModal.setAttribute('aria-hidden', 'false');
    }

    function startSelection(e, row, col){
        wordPuzzleState.isSelecting = true;
        wordPuzzleState.selectedCells = [];
        wordPuzzleState.startCell = { row, col };
        clearSelection();
    }

    function continueSelection(e, row, col){
        if(!wordPuzzleState.isSelecting || !wordPuzzleState.startCell) return;
        
        const start = wordPuzzleState.startCell;
        let newSelectedCells = [];
        let isValid = false;
        
        // Check horizontal
        if(start.row === row){
            const minCol = Math.min(start.col, col);
            const maxCol = Math.max(start.col, col);
            for(let c = minCol; c <= maxCol; c++){
                newSelectedCells.push({ row, col: c });
            }
            isValid = true;
        }
        // Check vertical
        else if(start.col === col){
            const minRow = Math.min(start.row, row);
            const maxRow = Math.max(start.row, row);
            for(let r = minRow; r <= maxRow; r++){
                newSelectedCells.push({ row: r, col });
            }
            isValid = true;
        }
        
        if(isValid){
            // Clear previous selection highlight
            wordPuzzleState.selectedCells.forEach(c => {
                const cellEl = document.querySelector(`[data-row="${c.row}"][data-col="${c.col}"]`);
                if(cellEl && !cellEl.classList.contains('found')) {
                    cellEl.classList.remove('selected');
                }
            });
            
            // Apply new selection
            wordPuzzleState.selectedCells = newSelectedCells;
            newSelectedCells.forEach(cell => {
                const cellEl = document.querySelector(`[data-row="${cell.row}"][data-col="${cell.col}"]`);
                if(cellEl && !cellEl.classList.contains('found')) {
                    cellEl.classList.add('selected');
                }
            });
        }
    }

    function endSelection(){
        wordPuzzleState.isSelecting = false;
        if(wordPuzzleState.selectedCells.length === 0) return;
        
        // Get selected word
        const word = wordPuzzleState.selectedCells.map(c => {
            return document.querySelector(`[data-row="${c.row}"][data-col="${c.col}"]`).textContent;
        }).join('');
        
        // Check if word is valid
        const puzzle = currentSession.wordPuzzle;
        let wordFound = false;
        
        for(let wordData of puzzle.words){
            if(wordData.word === word && !wordPuzzleState.foundWords.has(word)){
                wordPuzzleState.foundWords.add(word);
                wordFound = true;
                
                // Highlight permanently with green
                wordPuzzleState.selectedCells.forEach(c => {
                    const cellEl = document.querySelector(`[data-row="${c.row}"][data-col="${c.col}"]`);
                    if(cellEl){
                        cellEl.classList.remove('selected');
                        cellEl.classList.add('found');
                    }
                });
                
                updateFoundWords();
                updateWordCount();
                
                // Disable grid when all words found
                if(wordPuzzleState.foundWords.size === puzzle.words.length){
                    wordGridContainer.style.pointerEvents = 'none';
                    wordGridContainer.style.opacity = '0.6';
                    showSentenceForm();
                }
                break;
            }
        }
        
        // Word not found or already collected - clear blue selection
        if(!wordFound){
            clearSelection();
        }
        
        wordPuzzleState.selectedCells = [];
    }

    function clearSelection(){
        wordPuzzleState.selectedCells.forEach(c => {
            const cellEl = document.querySelector(`[data-row="${c.row}"][data-col="${c.col}"]`);
            if(cellEl && !cellEl.classList.contains('found')) {
                cellEl.classList.remove('selected');
            }
        });
    }

    function updateFoundWords(){
        const foundWordsBlocks = document.getElementById('foundWordsBlocks');
        const blockElements = foundWordsBlocks.querySelectorAll('.word-block');
        const wordsInDrop = Array.from(document.getElementById('sentenceDropZone').querySelectorAll('.sentence-block')).map(b => b.dataset.word);
        
        // Remove blocks that are already in sentence zone
        blockElements.forEach(block => {
            if(wordsInDrop.includes(block.dataset.word)){
                block.remove();
            }
        });
        
        // Add new found words
        Array.from(wordPuzzleState.foundWords).forEach(word => {
            const existingBlock = Array.from(blockElements).find(b => b.dataset.word === word);
            if(!existingBlock && !wordsInDrop.includes(word)){
                const block = document.createElement('div');
                block.className = 'word-block';
                block.textContent = word;
                block.draggable = true;
                block.dataset.word = word;
                
                block.addEventListener('dragstart', handleBlockDragStart);
                block.addEventListener('dragend', handleBlockDragEnd);
                
                foundWordsBlocks.appendChild(block);
            }
        });
    }
    
    function updateWordCount(){
        const puzzle = currentSession.wordPuzzle;
        const count = wordPuzzleState.foundWords.size;
        const total = puzzle.words.length;
        const wordCountEl = document.getElementById('wordCount');
        if(wordCountEl){
            wordCountEl.textContent = `${count}/${total} kata ditemukan`;
        }
    }

    function handleBlockDragStart(e){
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', this.dataset.word);
        this.classList.add('dragging');
    }

    function handleBlockDragEnd(e){
        this.classList.remove('dragging');
    }

    function setupDragDropZone(){
        const sentenceDropZone = document.getElementById('sentenceDropZone');
        
        sentenceDropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            sentenceDropZone.classList.add('drag-over');
        });
        
        sentenceDropZone.addEventListener('dragleave', (e) => {
            if(e.target === sentenceDropZone) sentenceDropZone.classList.remove('drag-over');
        });
        
        sentenceDropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            sentenceDropZone.classList.remove('drag-over');
            
            const word = e.dataTransfer.getData('text/plain');
            const draggedElement = document.querySelector(`.word-block[data-word="${word}"]`);
            
            if(draggedElement && !sentenceDropZone.querySelector(`.sentence-block[data-word="${word}"]`)){
                // Remove from found words
                draggedElement.remove();
                
                // Create placed block in drop zone
                const placedBlock = document.createElement('div');
                placedBlock.className = 'sentence-block';
                placedBlock.textContent = word;
                placedBlock.draggable = true;
                placedBlock.dataset.word = word;
                
                // Add remove button
                const removeBtn = document.createElement('span');
                removeBtn.className = 'remove-btn';
                removeBtn.textContent = '×';
                removeBtn.addEventListener('click', () => {
                    // Put block back to found words
                    placedBlock.remove();
                    const foundWordsBlocks = document.getElementById('foundWordsBlocks');
                    const newBlock = document.createElement('div');
                    newBlock.className = 'word-block';
                    newBlock.textContent = word;
                    newBlock.draggable = true;
                    newBlock.dataset.word = word;
                    newBlock.addEventListener('dragstart', handleBlockDragStart);
                    newBlock.addEventListener('dragend', handleBlockDragEnd);
                    foundWordsBlocks.appendChild(newBlock);
                    validateSentence();
                });
                placedBlock.appendChild(removeBtn);
                
                // Add drag handlers for reordering
                placedBlock.addEventListener('dragstart', (e) => {
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', word);
                });
                
                sentenceDropZone.appendChild(placedBlock);
                validateSentence();
            }
        });
    }

    function validateSentence(){
        const sentenceDropZone = document.getElementById('sentenceDropZone');
        const blocks = Array.from(sentenceDropZone.querySelectorAll('.sentence-block'));
        
        if(blocks.length === 0) {
            puzzleMsg.textContent = 'Belum ada balok kata!';
            puzzleMsg.style.color = '#f87171';
            return;
        }
        
        const userSentenceWords = blocks.map(b => b.dataset.word);
        const correctWords = currentSession.wordPuzzle.correctSentence.split(' ');
        
        // Check if all words placed and in correct order
        const isCorrect = userSentenceWords.length === correctWords.length &&
                          userSentenceWords.every((word, idx) => word === correctWords[idx]);
        
        if(isCorrect){
            puzzleMsg.textContent = '✓ Benar! Gembok terbuka!';
            puzzleMsg.style.color = '#34d399';
            collected = 1;
            
            // Flip card in modal
            const cardInPuzzle = document.getElementById('cardInPuzzle');
            if(cardInPuzzle){
                cardInPuzzle.classList.add('flipped');
                cardInPuzzle.style.cursor = 'default';
                cardInPuzzle.style.opacity = '1';
                // Remove locked click handler - allow card to be viewed
                cardInPuzzle.removeEventListener('click', handleCardInPuzzleClick);
            }
            
            // Disable further interaction
            sentenceDropZone.style.pointerEvents = 'none';
            blocks.forEach(b => {
                b.style.opacity = '0.8';
                b.draggable = false;
            });
            
            // Disable buttons
            document.getElementById('submitSentenceBtn').disabled = true;
            document.getElementById('resetSentenceBtn').disabled = true;
            
            // unlock card
            cards.forEach(c => c.classList.remove('locked'));
            const main = document.getElementById('mainCard');
            if(main){
                main.classList.add('flipped');
                main.setAttribute('aria-pressed','true');
                setTimeout(()=>{ main.classList.remove('flipped'); main.setAttribute('aria-pressed','false'); }, 1200);
            }
            
            setTimeout(()=>{ wordPuzzleModal.style.display = 'none'; wordPuzzleModal.setAttribute('aria-hidden','true'); }, 2000);
        } else {
            puzzleMsg.textContent = '🔒 Kartu belum bisa dibuka, susun kalimat dengan benar!';
            puzzleMsg.style.color = '#f87171';
            const cardInPuzzle = document.getElementById('cardInPuzzle');
            if(cardInPuzzle) cardInPuzzle.classList.remove('flipped');
        }
    }

    function showSentenceForm(){
        setupDragDropZone();
        const puzzle = currentSession.wordPuzzle;
        const totalWords = puzzle.words.length;
        puzzleMsg.textContent = `Semua ${totalWords} kata ditemukan! Sekarang susun kalimat dengan drag-drop.`;
        puzzleMsg.style.color = '#34d399';
        
        // Setup cardInPuzzle click handler to PREVENT flip
        const cardInPuzzle = document.getElementById('cardInPuzzle');
        if(cardInPuzzle){
            cardInPuzzle.style.cursor = 'not-allowed';
            cardInPuzzle.style.opacity = '0.8';
            cardInPuzzle.addEventListener('click', handleCardInPuzzleClick);
        }
    }
    
    function handleCardInPuzzleClick(e){
        e.preventDefault();
        e.stopPropagation();
        
        const cardInPuzzle = document.getElementById('cardInPuzzle');
        cardInPuzzle.classList.add('shake');
        
        puzzleMsg.textContent = '🔒 Temukan susunan kalimat dengan benar terlebih dahulu!';
        puzzleMsg.style.color = '#f87171';
        
        setTimeout(() => {
            cardInPuzzle.classList.remove('shake');
        }, 600);
    }

    document.getElementById('submitSentenceBtn')?.addEventListener('click', function(){
        validateSentence();
    });

    document.getElementById('resetSentenceBtn')?.addEventListener('click', function(){
        const sentenceDropZone = document.getElementById('sentenceDropZone');
        const blocks = Array.from(sentenceDropZone.querySelectorAll('.sentence-block'));
        blocks.forEach(b => {
            const word = b.dataset.word;
            b.remove();
            // Put block back to found words
            const foundWordsBlocks = document.getElementById('foundWordsBlocks');
            const newBlock = document.createElement('div');
            newBlock.className = 'word-block';
            newBlock.textContent = word;
            newBlock.draggable = true;
            newBlock.dataset.word = word;
            newBlock.addEventListener('dragstart', handleBlockDragStart);
            newBlock.addEventListener('dragend', handleBlockDragEnd);
            foundWordsBlocks.appendChild(newBlock);
        });
        puzzleMsg.textContent = '🔒 Kartu belum bisa dibuka, susun kalimat dulu!';
        puzzleMsg.style.color = '#f87171';
    });

})();
