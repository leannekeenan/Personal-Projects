const nflTeams = [
    { name: 'Select a team below', logo: '', disabled: true }, // Placeholder for the first option
    
    // AFC East
    { name: '--- AFC East ---', logo: '', disabled: true },
    { name: 'Buffalo Bills', logo: '/teams/bills.png' },
    { name: 'Miami Dolphins', logo: '/teams/dolphins.png' },
    { name: 'New England Patriots', logo: '/teams/patriots.png' },
    { name: 'New York Jets', logo: '/teams/jets.png' },
    
    // AFC North
    { name: '--- AFC North ---', logo: '', disabled: true },
    { name: 'Baltimore Ravens', logo: '/teams/ravens.png' },
    { name: 'Cincinnati Bengals', logo: '/teams/bengals.png' },
    { name: 'Cleveland Browns', logo: '/teams/browns.png' },
    { name: 'Pittsburgh Steelers', logo: '/teams/steelers.png' },
    
    // AFC South
    { name: '--- AFC South ---', logo: '', disabled: true },
    { name: 'Houston Texans', logo: '/teams/texans.png' },
    { name: 'Indianapolis Colts', logo: '/teams/colts.png' },
    { name: 'Jacksonville Jaguars', logo: '/teams/jaguars.png' },
    { name: 'Tennessee Titans', logo: '/teams/titans.png' },
    
    // AFC West
    { name: '--- AFC West ---', logo: '', disabled: true },
    { name: 'Denver Broncos', logo: '/teams/broncos.png' },
    { name: 'Kansas City Chiefs', logo: '/teams/chiefs.png' },
    { name: 'Las Vegas Raiders', logo: '/teams/raiders.png' },
    { name: 'Los Angeles Chargers', logo: '/teams/chargers.png' },
    
    // NFC East
    { name: '--- NFC East ---', logo: '', disabled: true },
    { name: 'Dallas Cowboys', logo: '/teams/cowboys.png' },
    { name: 'New York Giants', logo: '/teams/giants.png' },
    { name: 'Philadelphia Eagles', logo: '/teams/eagles.png' },
    { name: 'Washington Commanders', logo: '/teams/commanders.png' },
    
    // NFC North
    { name: '--- NFC North ---', logo: '', disabled: true },
    { name: 'Chicago Bears', logo: '/teams/bears.png' },
    { name: 'Detroit Lions', logo: '/teams/lions.png' },
    { name: 'Green Bay Packers', logo: '/teams/packers.png' },
    { name: 'Minnesota Vikings', logo: '/teams/vikings.png' },
    
    // NFC South
    { name: '--- NFC South ---', logo: '', disabled: true },
    { name: 'Atlanta Falcons', logo: '/teams/falcons.png' },
    { name: 'Carolina Panthers', logo: '/teams/panthers.png' },
    { name: 'New Orleans Saints', logo: '/teams/saints.png' },
    { name: 'Tampa Bay Buccaneers', logo: '/teams/buccaneers.png' },
    
    // NFC West
    { name: '--- NFC West ---', logo: '', disabled: true },
    { name: 'Arizona Cardinals', logo: '/teams/cardinals.png' },
    { name: 'Los Angeles Rams', logo: '/teams/rams.png' },
    { name: 'San Francisco 49ers', logo: '/teams/49ers.png' },
    { name: 'Seattle Seahawks', logo: '/teams/seahawks.png' }
];


const dateElement = document.querySelector('#date');

// Define options for the date format
const options = { 
    month: 'long', 
    day: 'numeric', 
    year: 'numeric' 
};

// Format the current date according to the options
const formattedDate = new Date().toLocaleDateString('en-US', options);

// Set the formatted date as the inner HTML of the date element
dateElement.innerHTML = formattedDate;


function populateDropdowns() {
    const dropdowns = document.querySelectorAll('select[name="team"]');
    
    dropdowns.forEach(dropdown => {
        nflTeams.forEach(team => {
            const option = document.createElement('option');
            option.value = team.name;
            option.textContent = team.name;
            dropdown.appendChild(option);
        });
    });
}

function showLogo(type, gameNumber) {
    const team = document.getElementById(`${type}Team${gameNumber}`).value;
    const logoPath = nflTeams.find(t => t.name === team)?.logo || '';
    document.getElementById(`${type}Logo${gameNumber}`).src = logoPath;
}

document.addEventListener('DOMContentLoaded', () => {
    populateDropdowns();
});
