const list = document.getElementById("bookings-list");
const count = document.getElementById("booking-count");
const message = document.getElementById("applications-message");

function showMessage(text, type) {
    message.textContent = text;
    message.className = "form-message " + type;
    message.style.display = "block";
}

function hideMessage() {
    message.textContent = "";
    message.className = "form-message";
    message.style.display = "none";
}

function addDetail(card, label, value) {
    const paragraph = document.createElement("p");
    const title = document.createElement("strong");
    title.textContent = label + ": ";
    paragraph.append(title, document.createTextNode(value || "—"));
    card.append(paragraph);
}

function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return value;
    }
    return date.toLocaleString("ru-RU");
}

function createBookingCard(booking) {
    const card = document.createElement("article");
    card.className = "application-card";

    const head = document.createElement("div");
    head.className = "application-head";

    const title = document.createElement("h2");
    title.textContent = "Заявка №" + booking.id;

    const status = document.createElement("span");
    status.className = "status";
    status.textContent = booking.status;

    head.append(title, status);
    card.append(head);

    addDetail(card, "Фамилия", booking.surname);
    addDetail(card, "Имя", booking.firstName);
    addDetail(card, "Отчество", booking.patronymic || "Не указано");
    addDetail(card, "Телефон", booking.phone);
    addDetail(card, "Почта", booking.email);
    addDetail(card, "Услуга", booking.serviceName);
    addDetail(card, "Согласие с политикой", booking.policyAgreement ? "Подтверждено" : "Нет");
    addDetail(card, "Дата заявки", formatDate(booking.createdAt));

    const deleteButton = document.createElement("button");
    deleteButton.className = "button button-danger button-small";
    deleteButton.type = "button";
    deleteButton.textContent = "Удалить заявку";
    deleteButton.addEventListener("click", function () {
        deleteBooking(booking.id);
    });

    card.append(deleteButton);
    return card;
}

async function loadBookings() {
    hideMessage();
    list.textContent = "Загружаем заявки...";

    try {
        const bookings = await GraciaDB.getBookings();
        bookings.sort(function (a, b) {
            return new Date(b.createdAt) - new Date(a.createdAt);
        });

        count.textContent = bookings.length;
        list.replaceChildren();

        if (bookings.length === 0) {
            const empty = document.createElement("div");
            empty.className = "info-card";
            empty.textContent = "Пока заявок нет. После отправки формы новая запись появится здесь.";
            list.append(empty);
            return bookings;
        }

        bookings.forEach(function (booking) {
            list.append(createBookingCard(booking));
        });

        return bookings;
    } catch (error) {
        list.textContent = "Не удалось открыть базу данных браузера.";
        showMessage("Запустите сайт через Live Server и попробуйте ещё раз.", "error");
        return [];
    }
}

async function deleteBooking(id) {
    if (!window.confirm("Удалить заявку №" + id + "?")) {
        return;
    }

    try {
        await GraciaDB.deleteBooking(id);
        await loadBookings();
        showMessage("Заявка удалена.", "success");
    } catch (error) {
        showMessage("Не удалось удалить заявку.", "error");
    }
}

document.getElementById("refresh-bookings").addEventListener("click", loadBookings);

document.getElementById("export-bookings").addEventListener("click", async function () {
    const bookings = await loadBookings();

    const file = new Blob(
        [JSON.stringify(bookings, null, 2)],
        { type: "application/json;charset=utf-8" }
    );

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "zayavki-gracia.json";
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    showMessage("Файл с заявками подготовлен.", "success");
});

document.getElementById("clear-bookings").addEventListener("click", async function () {
    if (!window.confirm("Удалить все заявки? Это действие нельзя отменить.")) {
        return;
    }

    try {
        await GraciaDB.clearBookings();
        await loadBookings();
        showMessage("Все заявки удалены.", "success");
    } catch (error) {
        showMessage("Не удалось очистить список заявок.", "error");
    }
});

loadBookings();
