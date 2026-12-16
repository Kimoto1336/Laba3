async function loadServicesPage() {
    const cardContainer = document.getElementById("service-cards");
    const serviceSelect = document.getElementById("calc-service");

    try {
        const services = await GraciaDB.getServices();

        cardContainer.replaceChildren();
        serviceSelect.replaceChildren();

        services.forEach(function (service) {
            const card = document.createElement("article");
            card.className = "service-card";

            const image = document.createElement("img");
            image.src = "assets/" + service.image;
            image.alt = service.name;

            const content = document.createElement("div");
            const title = document.createElement("h2");
            title.textContent = service.name;

            const description = document.createElement("p");
            description.textContent = service.description;

            const price = document.createElement("p");
            price.className = "service-price";
            price.textContent = "От " + service.priceFrom.toLocaleString("ru-RU") + " руб. за занятие";

            const link = document.createElement("a");
            link.className = "button button-small";
            link.href = "booking.html";
            link.textContent = "Записаться";

            content.append(title, description, price, link);
            card.append(image, content);
            cardContainer.append(card);

            const option = document.createElement("option");
            option.value = service.id;
            option.textContent = service.name;
            serviceSelect.append(option);
        });

        calculatePrice();
    } catch (error) {
        cardContainer.textContent = "Не удалось открыть базу данных браузера. Попробуйте запустить сайт через Live Server.";
    }
}

function calculatePrice() {
    const serviceId = Number(document.getElementById("calc-service").value);
    const tariff = document.getElementById("calc-tariff").value;
    const countInput = document.getElementById("calc-count");
    const unitPrice = document.getElementById("unit-price");
    const totalPrice = document.getElementById("total-price");
    const message = document.getElementById("calc-message");

    let count = Number(countInput.value);

    if (!Number.isInteger(count) || count < 4 || count > 12) {
        unitPrice.textContent = "—";
        totalPrice.textContent = "—";
        message.textContent = "Количество занятий должно быть от 4 до 12.";
        return;
    }

    GraciaDB.getServices().then(function (services) {
        const service = services.find(function (item) {
            return item.id === serviceId;
        });

        if (!service) {
            return;
        }

        const price = service.prices[tariff];
        const total = price * count;

        unitPrice.textContent = price.toLocaleString("ru-RU") + " руб.";
        totalPrice.textContent = total.toLocaleString("ru-RU") + " руб.";
        message.textContent = service.name + ", тариф «" +
            GraciaTariffNames[tariff] + "», " + count + " занятий.";
    });
}

["calc-service", "calc-tariff", "calc-count"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", calculatePrice);
    document.getElementById(id).addEventListener("change", calculatePrice);
});

loadServicesPage();
