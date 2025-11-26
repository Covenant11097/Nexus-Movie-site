const APILINK = 'https://api.themoviedb.org/3/discover/movie?sort_by=popularity.desc&api_key=6fbf60fadeaf8924e42ab6b48c63d788';
const IMG_PATH = 'https://image.tmdb.org/t/p/w500';
const SEARCHAPI = 'https://api.themoviedb.org/3/search/movie?api_key=6fbf60fadeaf8924e42ab6b48c63d788&query=';

const main = document.getElementById("section");
const form = document.getElementById("form");
const search = document.getElementById("query");
const empty = document.getElementById("empty");

const modal = document.getElementById('modal');
const modalBody = document.getElementById('modal-body');
const modalClose = document.getElementById('modal-close');

// initial load
returnMovies(APILINK);

function returnMovies(url) {
    fetch(url)
        .then(res => res.json())
        .then(function (data) {
            main.innerHTML = ""; // clear the section

            if (!data.results || data.results.length === 0) {
                empty.style.display = 'block';
                return;
            }

            empty.style.display = 'none';

            data.results.forEach(movie => {
                const card = document.createElement("div");
                card.classList.add("card");
                card.dataset.movieId = movie.id;

                const wrap = document.createElement('div');
                wrap.classList.add('card-wrap');

                const img = document.createElement("img");
                img.classList.add("poster");
                img.alt = movie.title || 'Movie poster';
                img.src = movie.poster_path ? (IMG_PATH + movie.poster_path) : 'https://via.placeholder.com/300x450?text=No+Image';

                const rating = document.createElement('div');
                rating.classList.add('rating');
                rating.textContent = movie.vote_average ? movie.vote_average.toFixed(1) : '—';

                wrap.appendChild(img);
                wrap.appendChild(rating);

                const body = document.createElement('div');
                body.classList.add('card-body');

                const title = document.createElement('div');
                title.classList.add('title');
                title.textContent = movie.title || 'Untitled';

                const meta = document.createElement('div');
                meta.classList.add('meta');
                meta.textContent = movie.release_date ? movie.release_date.slice(0, 4) : '';

                body.appendChild(title);
                body.appendChild(meta);

                card.appendChild(wrap);
                card.appendChild(body);

                // click to open trailer modal
                card.addEventListener('click', () => {
                    openTrailerModal(movie.id, movie.title);
                });

                main.appendChild(card);
            });
        })
        .catch(err => {
            console.error('Fetch error', err);
            empty.textContent = 'Unable to load results. Check your connection.';
            empty.style.display = 'block';
        });
}

function openTrailerModal(movieId, movieTitle) {
    // fetch videos for movie
    const key = '6fbf60fadeaf8924e42ab6b48c63d788';
    const url = `https://api.themoviedb.org/3/movie/${movieId}/videos?api_key=${key}`;

    modalBody.innerHTML = '<div style="padding:24px;color:#c9d6e5">Loading trailer…</div>';
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');

    fetch(url)
        .then(res => res.json())
        .then(data => {
            if (!data.results || data.results.length === 0) {
                modalBody.innerHTML = `<div style="padding:18px;color:#c9d6e5">No trailer found for ${movieTitle}.</div>`;
                return;
            }

            // prefer YouTube trailers
            const yt = data.results.find(v => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser')) || data.results.find(v => v.site === 'YouTube');

            if (yt) {
                const embed = `https://www.youtube.com/embed/${yt.key}?autoplay=1&rel=0`;
                modalBody.innerHTML = `<iframe src="${embed}" title="${movieTitle} trailer" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
            } else {
                modalBody.innerHTML = `<div style="padding:18px;color:#c9d6e5">No YouTube trailer available. <a href=\"https://www.themoviedb.org/movie/${movieId}\" target=\"_blank\" rel=\"noopener\">Open on TMDB</a></div>`;
            }
        })
        .catch(err => {
            console.error('Videos fetch error', err);
            modalBody.innerHTML = `<div style="padding:18px;color:#c9d6e5">Unable to load trailer.</div>`;
        });
}

// close modal helpers
function closeModal() {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    // remove iframe to stop playback
    modalBody.innerHTML = '';
}

modalClose.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
});

form.addEventListener("submit", (e) => {
    e.preventDefault();
    const searchItem = search.value.trim();

    if (searchItem) {
        returnMovies(SEARCHAPI + encodeURIComponent(searchItem));
        search.value = "";
    }
});
