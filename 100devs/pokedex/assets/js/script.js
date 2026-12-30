const API = 'https://pokeapi.co/api/v2';
const input = document.querySelector('#searchInput');
const info = document.querySelector('#pokemonInfo');
const image = document.querySelector('#pokemonImage');
let pokemon = null;
const cache = {};

document.querySelector('#searchButton').addEventListener('click', getPokemon);
input.addEventListener('keydown', e => {
    if (e.key === 'Enter') getPokemon();
});

async function getData(url) {
    if (!cache[url]) {
        const res = await fetch(url);
        if (!res.ok) throw new Error(res.status);
        cache[url] = await res.json();
    }
    return cache[url];
}

async function getPokemon() {
    const query = input.value.trim().toLowerCase();
    if (!query) return;

    try {
        pokemon = await getData(`${API}/pokemon/${encodeURIComponent(query)}`);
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

// arrays become a list, anything else is plain text
function show(content) {
    if (!Array.isArray(content)) {
        info.textContent = content;
        return;
    }
    const list = document.createElement('ul');
    for (const item of content) {
        const li = document.createElement('li');
        li.textContent = item;
        list.append(li);
    }
    info.replaceChildren(list);
}

function onClick(id, getText) {
    document.querySelector(id).addEventListener('click', async () => {
        if (!pokemon) return;
        const current = pokemon;
        try {
            const text = await getText();
            if (current === pokemon) show(text);
        } catch (err) {
            console.log(err);
            show('Could not load that info');
        }
    });
}

const stat = name => pokemon.stats.find(s => s.stat.name === name).base_stat;

// first 4 of this Pokémon's moves that appear in the list
function pickMoves(list) {
    const names = new Set(list.map(m => m.name));
    const found = pokemon.moves.map(m => m.move.name).filter(n => names.has(n));
    return found.length ? found.slice(0, 4) : 'None';
}

async function damageMoves(type) {
    const data = await getData(`${API}/move-damage-class/${type}`);
    return pickMoves(data.moves);
}

async function boostMoves(statName) {
    const data = await getData(`${API}/stat/${statName}`);
    return pickMoves(data.affecting_moves.increase.map(m => m.move));
}

async function evolutionStage() {
    const name = pokemon.species.name;
    const species = await getData(pokemon.species.url);
    const { chain } = await getData(species.evolution_chain.url);

    function findStage(link, stage) {
        if (link.species.name === name) return stage;
        for (const next of link.evolves_to) {
            const result = findStage(next, stage + 1);
            if (result) return result;
        }
    }

    return `Stage ${findStage(chain, 1)}`;
}

// damage multiplier from every attacking type, combining dual types
async function typeMatchups() {
    const totals = {};

    for (const { type } of pokemon.types) {
        const { damage_relations: d } = await getData(type.url);
        const apply = (list, x) => list.forEach(t => {
            totals[t.name] = (totals[t.name] ?? 1) * x;
        });
        apply(d.double_damage_from, 2);
        apply(d.half_damage_from, 0.5);
        apply(d.no_damage_from, 0);
    }

    return Object.entries(totals);
}

async function matchups(test) {
    const all = await typeMatchups();
    const found = all
        .filter(([, x]) => test(x))
        .map(([name, x]) => `${name} (×${x})`);
    return found.length ? found : 'None';
}

async function rarity() {
    const species = await getData(pokemon.species.url);
    if (species.is_mythical) return 'Mythical';
    if (species.is_legendary) return 'Legendary';
    return `${species.capture_rate}/255`;
}

onClick('#pokemon-name', () => pokemon.name);
onClick('#pokemon-type', () => pokemon.types.map(t => t.type.name));
onClick('#pokemon-evolution-stage', evolutionStage);
onClick('#pokemon-size', () => [`${pokemon.height / 10} m`, `${pokemon.weight / 10} kg`]);
onClick('#pokemon-hit-points', () => stat('hp'));
onClick('#pokemon-attack', () => damageMoves('physical'));
onClick('#pokemon-defense', () => boostMoves('defense'));
onClick('#pokemon-special-attack', () => damageMoves('special'));
onClick('#pokemon-special-defense', () => boostMoves('special-defense'));
onClick('#pokemon-speed', () => stat('speed'));
onClick('#pokemon-weakness', () => matchups(x => x > 1));
onClick('#pokemon-resistance', () => matchups(x => x < 1));
onClick('#pokemon-rarity', rarity);