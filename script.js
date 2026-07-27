const starsContainer = document.getElementById("stars");
const choicesContainer = document.getElementById("choices");
const feedback = document.getElementById("feedback");

let targetNumber = 0;

function generateStars() {
  targetNumber = Math.floor(Math.random() * 5) + 1;
  starsContainer.innerHTML = "";

  for (let i = 0; i < targetNumber; i++) {
    const star = document.createElement("span");
    star.textContent = "★";
    star.classList.add("star");
    starsContainer.appendChild(star);
  }
}

function generateChoices() {
  choicesContainer.innerHTML = "";

  for (let i = 1; i <= 5; i++) {
    const btn = document.createElement("button");
    btn.textContent = i;
    btn.classList.add("choice-btn");

    btn.onclick = () => checkAnswer(i);

    choicesContainer.appendChild(btn);
  }
}

function checkAnswer(value) {
  if (value === targetNumber) {
    feedback.textContent = "Great job!";
    feedback.className = "feedback success";

    setTimeout(() => {
      feedback.textContent = "";
      generateStars();
    }, 1000);
  } else {
    feedback.textContent = "Try again!";
    feedback.className = "feedback try-again";
  }
}

generateStars();
generateChoices();
