const input = document.querySelector('#searchInput');
const info = document.querySelector('#pokemonInfo');
const image = document.querySelector('#pokemonImage');
let pokemon = null;

document.querySelector('#searchButton').addEventListener('click', getPokemon);

async function getPokemon() {
    const query = input.value.trim().toLowerCase();
    if (!query) return;

    try {
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(query)}`);
        if (!res.ok) throw new Error(res.status);
        pokemon = await res.json();

        const art = pokemon.sprites.other['official-artwork'].front_default;
        image.innerHTML = `<img src="${art}" alt="${pokemon.name}" style="width: 100%; height: 100%; object-fit: contain;">`;
        show(pokemon.name);
    } catch (err) {
        console.log(err);
        pokemon = null;
        image.innerHTML = '';
        show('Could not load that Pokémon');
    }
}

function show(text) {
    info.textContent = text;
}

function onClick(id, getText) {
    document.querySelector(id).addEventListener('click', () => {
        if (pokemon) show(getText());
    });
}

const stat = name => pokemon.stats.find(s => s.stat.name === name).base_stat;

onClick('#pokemon-name', () => pokemon.name);
onClick('#pokemon-type', () => pokemon.types.map(t => t.type.name).join(' / '));
onClick('#pokemon-size', () => `${pokemon.height / 10} m, ${pokemon.weight / 10} kg`);
onClick('#pokemon-hit-points', () => stat('hp'));
onClick('#pokemon-attack', () => stat('attack'));
onClick('#pokemon-defense', () => stat('defense'));
onClick('#pokemon-special-attack', () => stat('special-attack'));
onClick('#pokemon-special-defense', () => stat('special-defense'));
onClick('#pokemon-speed', () => stat('speed'));