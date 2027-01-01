fetch("https://science.nasa.gov/wp-json/wp/v2/apod-basic?per_page=1")
.then(res => {
    if (!res.ok) throw new Error(res.status);
    return res.json();
})
.then(([data]) => {   // it's a list now, so grab the first entry
    const plain = html => new DOMParser().parseFromString(html, 'text/html').body.textContent;

    document.querySelector('.date').innerText = new Date().toDateString();
    document.querySelector('h2').innerText = plain(data.title);
    document.querySelector('.description').innerText = plain(data.explanation);

    // the image is in hdurl now, not url
    document.body.style.backgroundImage = `url("${data.hdurl}")`;
})
.catch(error => console.error('Error:', error));