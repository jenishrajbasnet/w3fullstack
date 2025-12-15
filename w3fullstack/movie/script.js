const API_URL = 'http://localhost:3000/movies';

const movieListDiv = document.getElementById('movie-list');
const searchInput = document.getElementById('search-input');
const form = document.getElementById('add-movie-form');

let allMovies = []; // Stores full list

// Render movie list
function renderMovies(moviesToDisplay) {
    movieListDiv.innerHTML = '';

    if (moviesToDisplay.length === 0) {
        movieListDiv.innerHTML = '<p>No movies found matching your criteria.</p>';
        return;
    }

  
    moviesToDisplay.forEach(movie => {
        const movieElement = document.createElement('div');
        movieElement.classList.add('movie-item');

        movieElement.innerHTML = `
            <p><strong>${movie.title}</strong> (${movie.year}) - ${movie.genre}</p>
            <button onclick="editMoviePrompt('${movie.id}', '${encodeURIComponent(movie.title)}', ${movie.year}, '${encodeURIComponent(movie.genre)}')">Edit</button>
            <button onclick="deleteMovie('${movie.id}')">Delete</button>
        `;

        movieListDiv.appendChild(movieElement);
    });
}


// Fetch movies (READ)
function fetchMovies() {
    fetch(API_URL)
        .then(res => res.json())
        .then(movies => {
            allMovies = movies;
            renderMovies(allMovies);
        })
        .catch(err => console.error('Error fetching movies:', err));
}

fetchMovies(); // Initial load

// Search Functionality
searchInput.addEventListener('input', () => {
    const searchTerm = searchInput.value.toLowerCase();

    const filteredMovies = allMovies.filter(movie => {
        const titleMatch = movie.title.toLowerCase().includes(searchTerm);
        const genreMatch = movie.genre.toLowerCase().includes(searchTerm);
        return titleMatch || genreMatch;
    });

    renderMovies(filteredMovies);
});

// CREATE (POST)
form.addEventListener('submit', function (event) {
    event.preventDefault();

    const newMovie = {
        title: document.getElementById('title').value,
        genre: document.getElementById('genre').value,
        year: parseInt(document.getElementById('year').value)
    };

    fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMovie)
    })
        .then(res => res.json())
        .then(() => {
            this.reset();
            fetchMovies();
        })
        .catch(err => console.error('Error adding movie:', err));
});

// UPDATE (PUT)
function editMoviePrompt(id, currentTitle, currentYear, currentGenre) {
    currentTitle = decodeURIComponent(currentTitle);
    currentGenre = decodeURIComponent(currentGenre);

    const newTitle = prompt("Enter new Title:", currentTitle);
    const newYearStr = prompt("Enter new Year:", currentYear);
    const newGenre = prompt("Enter new Genre:", currentGenre);

    if (newTitle && newYearStr && newGenre) {
        const updatedMovie = {
            id: id,
            title: newTitle,
            year: parseInt(newYearStr),
            genre: newGenre
        };
        updateMovie(id, updatedMovie);
    }
}


function updateMovie(movieId, updatedMovie) {
    fetch(`${API_URL}/${movieId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedMovie)
    })
        .then(res => res.json())
        .then(() => fetchMovies())
        .catch(err => console.error('Error updating movie:', err));
}

// DELETE
function deleteMovie(movieId) {
    fetch(`${API_URL}/${movieId}`, { method: 'DELETE' })
        .then(() => fetchMovies())
        .catch(err => console.error('Error deleting movie:', err));
}
