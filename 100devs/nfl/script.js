const nflTeams = [
    { name: 'Select a team below', logo: '', disabled: true }, // Placeholder for the first option
    
    // AFC East
    { name: '--- AFC East ---', logo: '', disabled: true },
    { name: 'Buffalo Bills', logo: '/100devs/nfl/teams/bills.png' },
    { name: 'Miami Dolphins', logo: '/100devs/nfl/teams/dolphins.png' },
    { name: 'New England Patriots', logo: '/100devs/nfl/teams/patriots.png' },
    { name: 'New York Jets', logo: '/100devs/nfl/teams/jets.png' },
    
    // AFC North
    { name: '--- AFC North ---', logo: '', disabled: true },
    { name: 'Baltimore Ravens', logo: '/100devs/nfl/teams/ravens.png' },
    { name: 'Cincinnati Bengals', logo: '/100devs/nfl/teams/bengals.png' },
    { name: 'Cleveland Browns', logo: '/100devs/nfl/teams/browns.png' },
    { name: 'Pittsburgh Steelers', logo: '/100devs/nfl/teams/steelers.png' },
    
    // AFC South
    { name: '--- AFC South ---', logo: '', disabled: true },
    { name: 'Houston Texans', logo: '/100devs/nfl/teams/texans.png' },
    { name: 'Indianapolis Colts', logo: '/100devs/nfl/teams/colts.png' },
    { name: 'Jacksonville Jaguars', logo: '/100devs/nfl/teams/jaguars.png' },
    { name: 'Tennessee Titans', logo: '/100devs/nfl/teams/titans.png' },
    
    // AFC West
    { name: '--- AFC West ---', logo: '', disabled: true },
    { name: 'Denver Broncos', logo: '/100devs/nfl/teams/broncos.png' },
    { name: 'Kansas City Chiefs', logo: '/100devs/nfl/teams/chiefs.png' },
    { name: 'Las Vegas Raiders', logo: '/100devs/nfl/teams/raiders.png' },
    { name: 'Los Angeles Chargers', logo: '/100devs/nfl/teams/chargers.png' },
    
    // NFC East
    { name: '--- NFC East ---', logo: '', disabled: true },
    { name: 'Dallas Cowboys', logo: '/100devs/nfl/teams/cowboys.png' },
    { name: 'New York Giants', logo: '/100devs/nfl/teams/giants.png' },
    { name: 'Philadelphia Eagles', logo: '/100devs/nfl/teams/eagles.png' },
    { name: 'Washington Commanders', logo: '/100devs/nfl/teams/commanders.png' },
    
    // NFC North
    { name: '--- NFC North ---', logo: '', disabled: true },
    { name: 'Chicago Bears', logo: '/100devs/nfl/teams/bears.png' },
    { name: 'Detroit Lions', logo: '/100devs/nfl/teams/lions.png' },
    { name: 'Green Bay Packers', logo: '/100devs/nfl/teams/packers.png' },
    { name: 'Minnesota Vikings', logo: '/100devs/nfl/teams/vikings.png' },
    
    // NFC South
    { name: '--- NFC South ---', logo: '', disabled: true },
    { name: 'Atlanta Falcons', logo: '/100devs/nfl/teams/falcons.png' },
    { name: 'Carolina Panthers', logo: '/100devs/nfl/teams/panthers.png' },
    { name: 'New Orleans Saints', logo: '/100devs/nfl/teams/saints.png' },
    { name: 'Tampa Bay Buccaneers', logo: '/100devs/nfl/teams/buccaneers.png' },
    
    // NFC West
    { name: '--- NFC West ---', logo: '', disabled: true },
    { name: 'Arizona Cardinals', logo: '/100devs/nfl/teams/cardinals.png' },
    { name: 'Los Angeles Rams', logo: '/100devs/nfl/teams/rams.png' },
    { name: 'San Francisco 49ers', logo: '/100devs/nfl/teams/49ers.png' },
    { name: 'Seattle Seahawks', logo: '/100devs/nfl/teams/seahawks.png' }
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
