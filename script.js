import { initializeLibraryView } from './library.js';

class TrieNode {
     constructor() { this.children = {}; 
     this.isEndOfWord = false; 
     this.songNode = null;
     } 
    }
class GenreNode { constructor(name) { 
    this.name = name; 
    this.children = []; 
} 
}
export class SongNode { constructor(title, url) { 
    this.title = title; 
    this.url = url; 
    this.prev = null; 
    this.next = null; 
    this.playCount = 0; 
}
 }

export class MusicPlaylist {
    constructor() {
        this.head = null; this.tail = null;
        this.currentSong = null;
        this.songMap = new Map(); 
        this.historyStack = []; 
        this.undoStack = [];
        this.trieRoot = new TrieNode(); 
        this.genreRoot = [];
    }

    addSong(title, url) { 
        const newNode = new SongNode(title, url);
        this.songMap.set(title, newNode);
        this.insertIntoTrie(title, newNode);
        if (!this.head) { 
            this.head = newNode; 
            this.tail = newNode; 
            this.currentSong = newNode; 
        }
        else { 
            this.tail.next = newNode; 
            newNode.prev = this.tail; 
            this.tail = newNode; }
    }

    addSongToGenre(genreName, title) {
        const node = this.songMap.get(title);
        if (!node) return;
        let genre = this.genreRoot.find(g => g.name === genreName);
        if (!genre) { genre = new GenreNode(genreName); this.genreRoot.push(genre); }
        genre.children.push(node);
    }

    getGenres() { 
        return this.genreRoot.map(g => g.name);
     }
    getSongsByGenre(name) { 
        return this.genreRoot.find(g => g.name === name)?.children.map(n => n.title) || [];
     }

    deleteSong(title) {
        const node = this.songMap.get(title);
        if (!node) return false;
        this.undoStack.push(node);
        if (node.prev) node.prev.next = node.next; if (node.next) node.next.prev = node.prev;
        if (node === this.head) this.head = node.next; if (node === this.tail) this.tail = node.prev;
        if (node === this.currentSong) this.currentSong = node.next || this.head;
        this.songMap.delete(title);
        return true;
    }

    undoDelete() {
        const node = this.undoStack.pop();
        if (!node) return null;
        this.addSong(node.title, node.url);
        return node.title;
    }

    insertIntoTrie(title, node) {
        let curr = this.trieRoot;
        for (let char of title.toLowerCase()) {
            if (!curr.children[char]) curr.children[char] = new TrieNode();
            curr = curr.children[char];
        }
        curr.isEndOfWord = true; 
        curr.songNode = node;
    }

    searchTrie(prefix) {
        let curr = this.trieRoot;
        for (let char of prefix.toLowerCase()) {
             if (!curr.children[char]) 
                return []; 
            curr = curr.children[char]; 

        }
        return this.dfsTrie(curr);
    }

    dfsTrie(node, res = []) {
        if (node.isEndOfWord) res.push(node.songNode.title);
        for (let char in node.children) this.dfsTrie(node.children[char], res);
        return res;
    }

    getShuffledPlaylist() {
        let res = this.displayPlaylist();
        for (let i = res.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [res[i], res[j]] = [res[j], res[i]];
        }
        return res;
    }

    getMostPlayedSongs() {
        return Array.from(this.songMap.values()).filter(s => s.playCount > 0)
            .sort((a,b) => b.playCount - a.playCount).map(s => `${s.title} (${s.playCount} plays)`);
    }

    displayPlaylist() {
        let res = []; let curr = this.head;
        while(curr) { res.push(curr.title); curr = curr.next; }
        return res;
    }

    next() { 
        if(this.currentSong?.next) { 
            this.currentSong = this.currentSong.next; 
            return this.currentSong.title;
         }
             return null; 
            }
    previous() {
         if(this.historyStack.length > 1) { 
            this.historyStack.pop(); 
            this.currentSong = this.historyStack.pop(); 
            return this.currentSong.title;
         } 
         return null; }
    addToHistory(n) {
         if(!this.historyStack.length || this.historyStack[this.historyStack.length-1] !== n) 
            this.historyStack.push(n); 
        }
    getSongByTitle(t) { 
        return this.songMap.get(t);
     }
}

const playlist = new MusicPlaylist();
const songs = [
    ["Linked List Lullaby", "Audio/Audio1.mp3"], ["The Doubly Dance Track", "Audio/Audio2.mp3"],
    ["Algorithm Anthem", "Audio/Audio3.mp3"], ["Queue Cover Song", "Audio/Audio4.mp3"],
    ["Pretty Little Baby", "Audio/Audio5.mp3"], ["Binary Beat", "Audio/Audio6.mp3"],
    ["Stack Symphony", "Audio/Audio7.mp3"], ["Recursion Rock", "Audio/Audio8.mp3"],
    ["Beauty", "Audio/Audio9.mp3"], ["Flower", "Audio/Audio10.mp3"], ["Song", "Audio/Audio11.mp3"]
];
songs.forEach(s => playlist.addSong(s[0], s[1]));
playlist.addSongToGenre("Educational", "Linked List Lullaby");
playlist.addSongToGenre("Educational", "Algorithm Anthem");
playlist.addSongToGenre("Nature", "Flower");

const songTitleEl = document.getElementById('song-title');
const playPauseBtn = document.getElementById('play-pause-btn');
const audioPlayer = document.getElementById('audio-player');
const progressBar = document.getElementById('progress-bar');
const currentTimeEl = document.getElementById('current-time');
const durationTimeEl = document.getElementById('duration-time');
const libraryBtn = document.getElementById('library-btn');
const libraryPage = document.getElementById('library-page');
let isPlaying = false, loadedUrl = null;
const library = initializeLibraryView(playlist, renderPlayer);

export function renderPlayer(force = false) {
    const s = playlist.currentSong; if(!s) return;
    if(force) isPlaying = true;
    songTitleEl.textContent = s.title;
    if(s.url !== loadedUrl) { audioPlayer.src = s.url; audioPlayer.load(); loadedUrl = s.url; s.playCount++; playlist.addToHistory(s); }
    isPlaying ? audioPlayer.play() : audioPlayer.pause();
    document.querySelector('#play-pause-btn i').className = isPlaying ? 'fas fa-pause' : 'fas fa-play';
    library.renderPlaylist();
}

audioPlayer.ontimeupdate = () => {
    progressBar.value = (audioPlayer.currentTime / audioPlayer.duration) * 100 || 0;
    currentTimeEl.textContent = formatTime(audioPlayer.currentTime);
    durationTimeEl.textContent = "-" + formatTime(audioPlayer.duration - audioPlayer.currentTime || 0);
};
function formatTime(s) { 
    const m = Math.floor(s/60), sec = Math.floor(s%60); 
    return `${m}:${sec < 10 ? '0' : ''}${sec}`; 
}
progressBar.onchange = (e) => audioPlayer.currentTime = audioPlayer.duration * (e.target.value/100);
document.getElementById('prev-btn').onclick = () => { 
    if(playlist.previous()) renderPlayer(true);
 };
document.getElementById('next-btn').onclick = () => { 
    if(playlist.next()) renderPlayer(true); 
};
playPauseBtn.onclick = () => { 
    isPlaying = !isPlaying; renderPlayer(); 

};
libraryBtn.onclick = () => {
     libraryPage.classList.remove('hidden'); 
     library.renderGenres(); 
     library.renderPlaylist(); };
renderPlayer();