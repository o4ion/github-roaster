const button = document.getElementById("roast-btn");
const input = document.getElementById("username-input");
const profileCard = document.getElementById("profile-card");
const roastBox = document.getElementById("roast-box");
const errorMsg = document.getElementById("error-msg");

button.addEventListener("click", function() {
  const username = input.value.trim();

  if (username === "") {
    alert("Type a username first!");
    return;
  }

hideAll();
  button.textContent = "Roasting...";
  button.disabled = true;
  fetchGitHubUser(username);
});

async function fetchGitHubUser(username) {
  const userUrl = `https://api.github.com/users/${username}`;
  const reposUrl = `https://api.github.com/users/${username}/repos?per_page=100`;

  try {
    const userResponse = await fetch(userUrl);

    if (!userResponse.ok) {
      errorMsg.classList.remove("hidden");
      return;
    }

    const user = await userResponse.json();
    const reposResponse = await fetch(reposUrl);
    const repos = await reposResponse.json();

    showProfile(user);
    const roast = generateRoast(user, repos);
    showRoast(roast);
    button.textContent = "Roast";
    button.disabled = false;

  } catch (error) {
    errorMsg.classList.remove("hidden");
    button.textContent = "Roast";
    button.disabled = false;
  }
}

function showProfile(user) {
  document.getElementById("avatar").src = user.avatar_url;
  document.getElementById("name").textContent = user.name || user.login;
  document.getElementById("bio").textContent = user.bio || "No bio. Mysterious.";
  document.getElementById("repos").textContent = `📦 ${user.public_repos} repos`;
  document.getElementById("followers").textContent = `👥 ${user.followers} followers`;
  document.getElementById("following").textContent = `👣 ${user.following} following`;

  profileCard.classList.remove("hidden");
}

function showRoast(roast) {
  document.getElementById("roast-text").textContent = roast;
  roastBox.classList.remove("hidden");
}

function hideAll() {
  profileCard.classList.add("hidden");
  roastBox.classList.add("hidden");
  errorMsg.classList.add("hidden");
}

function generateRoast(user, repos) {
  const roasts = [];

  if (user.public_repos === 0) {
    roasts.push("Zero repos. Bro has a GitHub account just to exist.");
  }

  const forkedRepos = repos.filter(r => r.fork);
  if (forkedRepos.length === repos.length && repos.length > 0) {
    roasts.push("Every single repo is a fork. This isn't a developer, this is a museum curator.");
  }

  const noDescription = repos.filter(r => !r.description);
  if (noDescription.length > repos.length * 0.8) {
    roasts.push("80% of repos have no description. The code is a mystery even to its creator.");
  }

  if (user.followers === 0) {
    roasts.push("Zero followers. Not even a bot cares.");
  }

  if (user.following > user.followers * 3) {
    roasts.push("Following way more people than follow back. The GitHub equivalent of leaving on read.");
  }

  if (!user.bio) {
    roasts.push("No bio. Either too cool to explain themselves or too lost to know where to start.");
  }

  if (user.public_repos > 50 && user.followers < 10) {
    roasts.push("50+ repos and less than 10 followers. Coding in complete silence.");
  }

  if (roasts.length === 0) {
    roasts.push("Actually decent GitHub profile. We're as surprised as you are.");
  }

  return roasts.join(" ");
}