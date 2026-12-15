const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const RAW_DATA = `Name:\tMbao Dash\tAnimal Theme\tCheetah\tPosition\tAttacker\tJersey No:\t10\tCard Tier:\tUltra Rare\tStyle\tExplosive Pace\tID:\tSFF10
Name:\tRuben Tide\tAnimal Theme\tBull\tPosition\tDefender\tJersey No:\t3\tCard Tier:\tRare\tStyle\tComposure\tID:\tSFF3
Name:\tPedra Orbit\tAnimal Theme\tLynx\tPosition\tMidfielder\tJersey No:\t8\tCard Tier:\tRare\tStyle\tBalance\tID:\tSFF8
Name:\tLuko Fang\tAnimal Theme\tWolf\tPosition\tMidfielder\tJersey No:\t10\tCard Tier:\tCommon\tStyle\tTactical\tID:\tSFF104
Name:\tKevin Vision\tAnimal Theme\tFox\tPosition\tMidfielder\tJersey No:\t7\tCard Tier:\tRare\tStyle\tCreative\tID:\tSFF7
Name:\tKaino Thunder\tAnimal Theme\tWolfhound\tPosition\tAttacker\tJersey No:\t9\tCard Tier:\tRare\tStyle\tFinishing\tID:\tSFF9
Name:\tNey Blaze\tAnimal Theme\tPanther\tPosition\tAttacker\tJersey No:\t10\tCard Tier:\tUltra Rare\tStyle\tSkill\tID:\tSFF103
Name:\tVirig Wall\tAnimal Theme\tBear\tPosition\tDefender\tJersey No:\t4\tCard Tier:\tRare\tStyle\tPower\tID:\tSFF4
Name:\tRudi Horn\tAnimal Theme\tRhino\tPosition\tDefender\tJersey No:\t2\tCard Tier:\tRare\tStyle\tWarrior\tID:\tSFF2
Name:\tVini Flash\tAnimal Theme\tJaguar\tPosition\tAttacker\tJersey No:\t7\tCard Tier:\tRare\tStyle\tDribbling\tID:\tSFF7
Name:\tRodo Core\tAnimal Theme\tBull\tPosition\tMidfielder\tJersey No:\t16\tCard Tier:\tRare\tStyle\tControl\tID:\tSFF16
Name:\tMbao Dash\tAnimal Theme\tCheetah\tPosition\tAttacker\tJersey No:\t10\tCard Tier:\tUltra Rare\tStyle\tExplosive Pace\tID:\tSFF102`;

function formatSffId(rawId) {
  return rawId.trim().toUpperCase().replace(/^SFF-?/, 'SFF-');
}

function loadPlayers() {
  const tsvPath = path.join(__dirname, 'players.tsv');
  const csvPath = path.join(__dirname, 'players.csv');

  let content = RAW_DATA;
  if (fs.existsSync(tsvPath)) {
    content = fs.readFileSync(tsvPath, 'utf8');
  } else if (fs.existsSync(csvPath)) {
    content = fs.readFileSync(csvPath, 'utf8');
  }

  return content
    .split(/\r?\n/)
    .filter((line) => line.trim() !== '')
    .map((line) => {
      const delimiter = line.includes('\t') ? '\t' : ',';
      const cols = line.split(delimiter).map((c) => c.trim());

      return {
        id: formatSffId(cols[13]),
        name: cols[1],
        animalTheme: cols[3],
        position: cols[5],
        jerseyNo: Number(cols[7]),
        cardTier: cols[9],
        style: cols[11],
      };
    });
}

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  next();
});

// Health check & root route for Render
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    api: 'Shezan Football Fever 2026 API',
    endpoints: ['/api/players', '/api/players/SFF-10'],
  });
});

// GET all players
app.get('/api/players', (req, res) => {
  let players = loadPlayers();
  const { tier, position } = req.query;

  if (tier) {
    players = players.filter((p) => p.cardTier.toLowerCase() === tier.toLowerCase());
  }
  if (position) {
    players = players.filter((p) => p.position.toLowerCase() === position.toLowerCase());
  }

  res.json({
    game: 'Shezan Football Fever 2026',
    count: players.length,
    players,
  });
});

// GET player(s) by ID starting with "SFF-"
app.get('/api/players/:id', (req, res) => {
  const requestedId = req.params.id.trim().toUpperCase();

  if (!requestedId.startsWith('SFF-')) {
    return res.status(400).json({
      error: 'Invalid ID. Player ID must start with "SFF-" (e.g., SFF-10).',
    });
  }

  const matches = loadPlayers().filter((p) => p.id === requestedId);

  if (matches.length === 0) {
    return res.status(404).json({
      error: `No player found with ID ${requestedId}`,
    });
  }

  res.json({
    queryId: requestedId,
    count: matches.length,
    result: matches.length === 1 ? matches[0] : matches,
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Shezan Football Fever 2026 API running on port ${PORT}`);
});
