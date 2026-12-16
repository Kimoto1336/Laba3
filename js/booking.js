const bookingForm = document.getElementById("booking-form");
const serviceField = document.getElementById("booking-service");
const phoneField = document.getElementById("phone");
const submitButton = document.getElementById("booking-submit");
const messageBox = document.getElementById("form-message");

const namePattern = /^[А-Яа-яЁё ]+$/;
const phonePattern = /^\+7\([0-9]{3}\)-[0-9]{3}-[0-9]{2}-[0-9]{2}$/;

function setError(id, text) {
    document.getElementById(id).textContent = text;
}

function showMessage(text, type) {
    messageBox.textContent = text;
    messageBox.className = "form-message " + type;
    messageBox.style.display = "block";
}

async function loadBookingServices() {
    try {
        const services = await GraciaDB.getServices();
        serviceField.replaceChildren();

        const firstOption = document.createElement("option");
        firstOption.value = "";
        firstOption.textContent = "Выберите услугу";
        serviceField.append(firstOption);

        services.forEach(function (service) {
            const option = document.createElement("option");
            option.value = service.id;
            option.textContent = service.name;
            serviceField.append(option);
        });
    } catch (error) {
        serviceField.innerHTML = '<option value="">Не удалось загрузить список услуг</option>';
        showMessage("База данных браузера недоступна. Запустите сайт через Live Server.", "error");
    }
}

phoneField.addEventListener("input", function () {
    let digits = phoneField.value.replace(/\D/g, "");

    if (digits.startsWith("7") || digits.startsWith("8")) {
        digits = digits.slice(1);
    }

    digits = digits.slice(0, 10);

    let formatted = "+7";

    if (digits.length > 0) {
        formatted += "(" + digits.slice(0, 3);
    }

    if (digits.length >= 3) {
        formatted += ")-" + digits.slice(3, 6);
    }

    if (digits.length >= 6) {
        formatted += "-" + digits.slice(6, 8);
    }

    if (digits.length >= 8) {
        formatted += "-" + digits.slice(8, 10);
    }

    phoneField.value = formatted;
});

bookingForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const fields = {
        surname: document.getElementById("surname").value.trim(),
        firstName: document.getElementById("first-name").value.trim(),
        patronymic: document.getElementById("patronymic").value.trim(),
        phone: phoneField.value.trim(),
        email: document.getElementById("email").value.trim(),
        serviceId: Number(serviceField.value),
        policyAgreement: document.getElementById("policy-agreement").checked
    };

    const errors = {
        surname: "",
        firstName: "",
        patronymic: "",
        phone: "",
        email: "",
        service: "",
        policyAgreement: ""
    };

    if (!fields.surname || !namePattern.test(fields.surname)) {
        errors.surname = "Укажите фамилию русскими буквами.";
    }

    if (!fields.firstName || !namePattern.test(fields.firstName)) {
        errors.firstName = "Укажите имя русскими буквами.";
    }

    if (!fields.patronymic || !namePattern.test(fields.patronymic)) {
        errors.patronymic = "Укажите отчество кириллицей и пробелами.";
    }

    if (!phonePattern.test(fields.phone)) {
        errors.phone = "Формат телефона: +7(XXX)-XXX-XX-XX. Например: +7(322)-142-42-42.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
        errors.email = "Введите правильный адрес электронной почты.";
    }

    if (!fields.serviceId) {
        errors.service = "Выберите услугу.";
    }

    if (!fields.policyAgreement) {
        errors.policyAgreement = "Подтвердите согласие с политикой клуба.";
    }

    setError("surname-error", errors.surname);
    setError("first-name-error", errors.firstName);
    setError("patronymic-error", errors.patronymic);
    setError("phone-error", errors.phone);
    setError("email-error", errors.email);
    setError("service-error", errors.service);
    setError("policy-error", errors.policyAgreement);

    if (Object.values(errors).some(function (value) {
        return value !== "";
    })) {
        showMessage("Проверьте поля формы и исправьте отмеченные ошибки.", "error");
        return;
    }

    const services = await GraciaDB.getServices();
    const selectedService = services.find(function (service) {
        return service.id === fields.serviceId;
    });

    if (!selectedService) {
        showMessage("Выбранная услуга не найдена. Обновите страницу.", "error");
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Сохраняем...";

    try {
        const booking = {
            surname: fields.surname,
            firstName: fields.firstName,
            patronymic: fields.patronymic,
            phone: fields.phone,
            email: fields.email,
            serviceId: selectedService.id,
            serviceName: selectedService.name,
            policyAgreement: true,
            status: "Новая",
            createdAt: new Date().toISOString()
        };

        const bookingId = await GraciaDB.addBooking(booking);

        bookingForm.reset();
        showMessage("Спасибо! Заявка №" + bookingId + " сохранена в этом браузере.", "success");
    } catch (error) {
        showMessage("Не получилось сохранить заявку. Проверьте, разрешено ли хранение данных в браузере.", "error");
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Записаться";
    }
});

loadBookingServices();
