const playlistListEl = document.getElementById('playlist-list');
const libraryPage = document.getElementById('library-page');
const closeLibraryBtn = document.getElementById('close-library-btn');
const searchInput = document.getElementById('song-search');
const shuffleBtn = document.getElementById('shuffle-btn');
const mostPlayedBtn = document.getElementById('most-played-btn');
const genreNav = document.getElementById('genre-nav');
const undoBtn = document.getElementById('undo-btn');

// NEW: Add Song Elements
const addSongBtn = document.getElementById('add-song-btn');
const newTitleInp = document.getElementById('new-song-title');
const newUrlInp = document.getElementById('new-song-url');
const newGenreInp = document.getElementById('new-song-genre');

export function initializeLibraryView(playlist, renderPlayer) {

    function renderGenres() {
        genreNav.innerHTML = '';
        const genres = playlist.getGenres();
        
        const allBtn = document.createElement('button');
        allBtn.className = 'secondary-btn';
        allBtn.textContent = 'All Songs';
        allBtn.onclick = () => renderPlaylist();
        genreNav.appendChild(allBtn);

        genres.forEach(genreName => {
            const btn = document.createElement('button');
            btn.className = 'secondary-btn';
            btn.textContent = genreName;
            btn.onclick = () => renderPlaylist(playlist.getSongsByGenre(genreName));
            genreNav.appendChild(btn);
        });
    }

    function renderPlaylist(songsToDisplay = null) {
        playlistListEl.innerHTML = '';
        const songs = songsToDisplay || playlist.displayPlaylist(); 

        songs.forEach((title, index) => {
            const listItem = document.createElement('li');
            listItem.className = 'playlist-item';
            
            const textSpan = document.createElement('span');
            textSpan.textContent = `${index + 1}. ${title}`;
            listItem.appendChild(textSpan);

            const delBtn = document.createElement('button');
            delBtn.innerHTML = '<i class="fas fa-trash"></i>';
            delBtn.className = 'delete-btn';
            delBtn.onclick = (e) => {
                e.stopPropagation();
                let cleanTitle = title.includes(" (") ? title.split(" (")[0] : title;
                if (playlist.deleteSong(cleanTitle)) {
                    renderPlaylist();
                    renderPlayer();
                }
            };
            listItem.appendChild(delBtn);

            let cleanTitle = title.includes(" (") ? title.split(" (")[0] : title;
            if (playlist.currentSong && cleanTitle === playlist.currentSong.title) {
                listItem.classList.add('playing');
            }
            playlistListEl.appendChild(listItem);
        });
    }

    // --- Add Song Handler ---
    addSongBtn.addEventListener('click', () => {
        const title = newTitleInp.value.trim();
        const url = newUrlInp.value.trim();
        const genre = newGenreInp.value;

        if (title && url) {
            playlist.addSong(title, url);
            playlist.addSongToGenre(genre, title);
            
            // Refresh views
            renderPlaylist();
            renderGenres();
            
            // Clear inputs
            newTitleInp.value = '';
            newUrlInp.value = '';
            alert(`${title} added!`);
        } else {
            alert("Please fill in both title and URL.");
        }
    });

    // Event Listeners
    playlistListEl.addEventListener('click', (e) => {
        if (e.target.tagName === 'LI' || e.target.tagName === 'SPAN') {
            const li = e.target.closest('li');
            let songTitle = li.querySelector('span').textContent.split(". ")[1];
            if (songTitle.includes(" (")) songTitle = songTitle.split(" (")[0];
            
            const node = playlist.getSongByTitle(songTitle);
            if (node) {
                playlist.currentSong = node;
                renderPlayer(true);
                libraryPage.classList.add('hidden');
            }
        }
    });

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value;
        renderPlaylist(query ? playlist.searchTrie(query) : null);
    });

    undoBtn.onclick = () => { 
        if(playlist.undoDelete()) renderPlaylist(); 
    };
    shuffleBtn.onclick = () => {
         renderPlaylist(playlist.getShuffledPlaylist());
        libraryPage.classList.remove('hidden'); renderGenres();
     };
    mostPlayedBtn.onclick = () => { 
        renderPlaylist(playlist.getMostPlayedSongs()); 
        libraryPage.classList.remove('hidden'); renderGenres(); 
    };
    closeLibraryBtn.onclick = () => libraryPage.classList.add('hidden');

    return { renderPlaylist, renderGenres };
}