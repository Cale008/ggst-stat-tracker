
// ==========================================
// GGST STAT TRACKER
// Main JavaScript File
// ==========================================


// LOAD SAVED MATCHES

let matches = JSON.parse(
  localStorage.getItem("ggstMatches") || "[]"
);


// GET HTML ELEMENTS

const form = document.getElementById("matchForm");

const characterSelect =
  document.getElementById("character");

const opponentSelect =
  document.getElementById("opponent");


// ==========================================
// CHARACTER SELECTION
// ==========================================

function populateCharacters(select) {

  select.innerHTML = "";

  const placeholder = document.createElement("option");

  placeholder.value = "";
  placeholder.textContent = "Select a character";
  placeholder.disabled = true;
  placeholder.selected = true;

  select.appendChild(placeholder);

  characters.forEach(character => {

    const option = document.createElement("option");

    option.value = character.name;
    option.textContent = character.name;

    select.appendChild(option);

  });

}


// POPULATE BOTH DROPDOWNS

populateCharacters(characterSelect);
populateCharacters(opponentSelect);

// ==========================================
// GGST CHARACTER SELECT GRID
// ==========================================

function renderCharacterGrid(select, gridId) {

  const grid = document.getElementById(gridId);

  grid.replaceChildren();

  characters.forEach(character => {

    const card = document.createElement("button");

    card.type = "button";
    card.className = "fighter-card";

    card.addEventListener("click", () => {

      // Update the hidden dropdown
      select.value = character.name;

      // Update the selected portrait
      if (select.id === "character") {
        updatePortrait("character", "characterPortrait");
      } else {
        updatePortrait("opponent", "opponentPortrait");
      }

      // Highlight selected fighter
      grid.querySelectorAll(".fighter-card").forEach(item => {
        item.classList.remove("selected");
      });

      card.classList.add("selected");

    });

    const img = document.createElement("img");

    img.src = `images/${character.slug}.png`;
    img.alt = character.name;

    img.onerror = () => {
      img.style.visibility = "hidden";
    };

    const name = document.createElement("span");

    name.textContent = character.name;

    card.append(img, name);

    grid.appendChild(card);

  });

}


// CREATE BOTH CHARACTER GRIDS

renderCharacterGrid(characterSelect, "playerGrid");

renderCharacterGrid(opponentSelect, "opponentGrid");


// ==========================================
// CHARACTER PORTRAITS
// ==========================================

function updatePortrait(selectId, imageId) {

  const name = document.getElementById(selectId).value;

  const character = characters.find(
    c => c.name === name
  );

  const img = document.getElementById(imageId);

  if (!character) {

    img.removeAttribute("src");
    img.style.display = "none";

    return;
  }

  img.style.display = "block";

  img.src = `images/${character.slug}.png`;

  img.onerror = () => {
    img.style.display = "none";
  };

}


// UPDATE PORTRAITS WHEN SELECTING CHARACTERS

characterSelect.addEventListener("change", () => {

  updatePortrait(
    "character",
    "characterPortrait"
  );

});


opponentSelect.addEventListener("change", () => {

  updatePortrait(
    "opponent",
    "opponentPortrait"
  );

});


// ==========================================
// SAVE MATCHES
// ==========================================

function save() {

  localStorage.setItem(
    "ggstMatches",
    JSON.stringify(matches)
  );

  render();

}


// ==========================================
// ADD NEW MATCH
// ==========================================

function addMatch(event) {

  event.preventDefault();

  const character = characterSelect.value;

  const opponent = opponentSelect.value;

  const result = document.getElementById("result").value;

  if (!character || !opponent) {

    alert("Please select both characters!");

    return;
  }

  matches.unshift({

    character: character,

    opponent: opponent,

    result: result,

    date: new Date().toLocaleDateString()

  });


  // RESET FORM

  form.reset();
  
  updatePortrait("character", "characterPortrait");
  updatePortrait("opponent", "opponentPortrait");
  
  document.querySelectorAll(".fighter-card").forEach(card => {
    card.classList.remove("selected");
  });


  // SAVE MATCH

  save();

}


// ==========================================
// DELETE MATCH
// ==========================================

function deleteMatch(index) {

  matches.splice(index, 1);

  save();

}


// ==========================================
// UPDATE DASHBOARD
// ==========================================

function render() {

  const wins = matches.filter(
    m => m.result === "win"
  ).length;

  const total = matches.length;

  const rate = total
    ? (wins / total * 100).toFixed(1)
    : 0;


  // UPDATE MAIN STATISTICS

  document.getElementById("total").textContent = total;

  document.getElementById("wins").textContent = wins;

  document.getElementById("rate").textContent =
    rate + "%";


  // UPDATE OTHER SECTIONS

  renderHistory();

  renderCharacterStats();

}


// ==========================================
// MATCH HISTORY
// ==========================================

function renderHistory() {

  const history = document.getElementById("history");

  history.replaceChildren();


  if (matches.length === 0) {

    history.textContent = "No matches recorded yet.";

    return;
  }


  matches.forEach((match, index) => {

    const row = document.createElement("div");

    row.className = "match";


    const details = document.createElement("div");


    const title = document.createElement("strong");

    title.textContent =
      `${match.character} vs ${match.opponent}`;


    const result = document.createElement("div");

    result.className = match.result;

    result.textContent =
      `${match.result.toUpperCase()} · ${match.date}`;


    details.append(title, result);


    // DELETE BUTTON

    const button = document.createElement("button");

    button.className = "delete";

    button.textContent = "Delete";

    button.addEventListener("click", () => {

      deleteMatch(index);

    });


    row.append(details, button);

    history.appendChild(row);

  });

}


// ==========================================
// CHARACTER STATISTICS
// ==========================================

function renderCharacterStats() {

  const container =
    document.getElementById("characterStats");

  container.replaceChildren();


  characters.forEach(character => {

    // FIND MATCHES USING THIS CHARACTER

    const characterMatches = matches.filter(
      m => m.character === character.name
    );


    // CALCULATE WINS

    const wins = characterMatches.filter(
      m => m.result === "win"
    ).length;


    // CALCULATE LOSSES

    const total = characterMatches.length;

    const losses = total - wins;


    // CALCULATE WIN RATE

    const winRate = total
      ? (wins / total * 100).toFixed(1)
      : 0;


    // CREATE CHARACTER ROW

    const row = document.createElement("div");

    row.className = "character-stat";

    row.style.cursor = "pointer";


    const characterName =
      document.createElement("span");

    characterName.textContent = character.name;


    const stats = document.createElement("strong");

    stats.textContent =
      `${wins}W / ${losses}L (${winRate}%)`;


    row.append(characterName, stats);


    // OPEN CHARACTER PROFILE WHEN CLICKED

    row.addEventListener("click", () => {

      localStorage.setItem(
        "selectedCharacter",
        character.name
      );

      window.location.href = "character.html";

    });


    container.appendChild(row);

  });

}


// ==========================================
// FORM EVENT
// ==========================================

form.addEventListener("submit", addMatch);


// ==========================================
// INITIAL DASHBOARD LOAD
// ==========================================

render();


// ==========================================
// MATCHUP STATISTICS
// ==========================================

function renderMatchups() {

  const container = document.getElementById("matchups");

  if (!container) return;

  container.replaceChildren();

  // Get all characters used by the player
  const playerCharacters = [
    ...new Set(matches.map(m => m.character))
  ];

  playerCharacters.forEach(playerCharacter => {

    const section = document.createElement("div");
    section.className = "matchup-section";

    const heading = document.createElement("h3");
    heading.textContent = playerCharacter;

    section.appendChild(heading);

    // Find opponents faced while using this character
    const opponents = [
      ...new Set(
        matches
          .filter(m => m.character === playerCharacter)
          .map(m => m.opponent)
      )
    ];

    opponents.forEach(opponent => {

      const matchupMatches = matches.filter(
        m =>
          m.character === playerCharacter &&
          m.opponent === opponent
      );

      const wins = matchupMatches.filter(
        m => m.result === "win"
      ).length;

      const losses = matchupMatches.filter(
        m => m.result === "loss"
      ).length;

      const total = matchupMatches.length;

      const rate = total
        ? (wins / total * 100).toFixed(1)
        : 0;

      const row = document.createElement("div");
      row.className = "matchup-row";

      const name = document.createElement("strong");
      name.textContent = opponent;

      const stats = document.createElement("span");
      stats.textContent =
        `${wins}W / ${losses}L (${rate}%)`;

      const bar = document.createElement("div");
      bar.className = "matchup-bar";

      const fill = document.createElement("div");
      fill.className = "matchup-fill";
      fill.style.width = `${rate}%`;

      bar.appendChild(fill);

      row.append(name, stats, bar);

      section.appendChild(row);

    });

    container.appendChild(section);

  });

}


renderMatchups();
