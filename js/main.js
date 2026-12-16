const reviews = [
    {
        text: "«Мне нравится, что тренер объясняет упражнения и помогает подобрать нагрузку. После занятия чувствую себя бодрее».",
        author: "Анна"
    },
    {
        text: "«Перед первой групповой тренировкой немного волновалась, но всё прошло спокойно. Теперь стараюсь приходить каждую неделю».",
        author: "Мария"
    },
    {
        text: "«Хорошо, что в клубе есть разные направления. Можно выбрать занятие под настроение и уровень подготовки».",
        author: "Екатерина"
    }
];

let reviewIndex = 0;

function showReview() {
    const text = document.getElementById("review-text");
    const author = document.getElementById("review-author");

    if (!text || !author) {
        return;
    }

    text.textContent = reviews[reviewIndex].text;
    author.textContent = reviews[reviewIndex].author;
}

document.getElementById("previous-review")?.addEventListener("click", function () {
    reviewIndex = (reviewIndex + reviews.length - 1) % reviews.length;
    showReview();
});

document.getElementById("next-review")?.addEventListener("click", function () {
    reviewIndex = (reviewIndex + 1) % reviews.length;
    showReview();
});
