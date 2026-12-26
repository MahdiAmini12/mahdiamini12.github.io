const GITHUB_USER = "MahdiAmini12";

const repoGrid = document.getElementById("repoGrid");
const repoStatus = document.getElementById("repoStatus");

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[char]));
}

async function loadRepositories() {
  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=6&type=owner`, {
      headers: { "Accept": "application/vnd.github+json" }
    });
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
    const repositories = await response.json();
    const visible = repositories
      .filter(repo => !repo.fork)
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
      .slice(0, 6);

    if (!visible.length) throw new Error("No public repositories found.");

    repoGrid.innerHTML = visible.map((repo, index) => `
      <article class="repo-card">
        <div class="repo-card-top"><span>REPOSITORY / 0${index + 1}</span><span>↗</span></div>
        <h3>${escapeHTML(repo.name.replace(/[-_]/g, " "))}</h3>
        <p>${escapeHTML(repo.description || "A public project from my GitHub workspace. Explore the repository for source code and details.")}</p>
        <div class="repo-card-footer">
          <span class="repo-language">${escapeHTML(repo.language || "Source code")}</span>
          <a href="${escapeHTML(repo.html_url)}" target="_blank" rel="noreferrer">VIEW PROJECT ↗</a>
        </div>
      </article>
    `).join("");
    repoStatus.textContent = `${visible.length} PUBLIC PROJECTS`;
  } catch (error) {
    repoGrid.innerHTML = `<article class="repo-card repo-error"><div class="repo-card-top"><span>GITHUB CONNECTION</span><span>↗</span></div><h3>Explore my repositories</h3><p>Projects could not be loaded automatically right now. You can still browse all public repositories directly on GitHub.</p><div class="repo-card-footer"><span>GITHUB</span><a href="https://github.com/${GITHUB_USER}?tab=repositories" target="_blank" rel="noreferrer">OPEN GITHUB ↗</a></div></article>`;
    repoStatus.textContent = "DIRECT LINK AVAILABLE";
  }
}

const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");
menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

document.getElementById("year").textContent = new Date().getFullYear();
loadRepositories();

// Lightweight animated network background.
const canvas = document.getElementById("network");
const ctx = canvas.getContext("2d");
let points = [];
let width = 0, height = 0;
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = Math.min(850, Math.max(650, document.body.scrollHeight * .42));
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.min(65, Math.floor(width / 18));
  points = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - .5) * .22,
    vy: (Math.random() - .5) * .22
  }));
}
function drawNetwork() {
  ctx.clearRect(0, 0, width, height);
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > width) p.vx *= -1;
    if (p.y < 0 || p.y > height) p.vy *= -1;
    for (let j = i + 1; j < points.length; j++) {
      const q = points[j];
      const dx = p.x - q.x, dy = p.y - q.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < 125) {
        ctx.strokeStyle = `rgba(94,231,242,${(1 - distance / 125) * .12})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
    }
    ctx.fillStyle = "rgba(110,207,230,.38)";
    ctx.fillRect(p.x, p.y, 1.5, 1.5);
  }
  requestAnimationFrame(drawNetwork);
}
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  resizeCanvas();
  drawNetwork();
  window.addEventListener("resize", resizeCanvas);
} else {
  canvas.style.display = "none";
}
