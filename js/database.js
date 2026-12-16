const initialServices = [
    {
        id: 1,
        slug: "yoga",
        name: "Йога",
        description: "Занятие включает силовые и растягивающие асаны, дыхательные упражнения, элементы медитации. Способствует укреплению всех групп мышц, повышает гибкость тела, гармонизирует эмоциональное состояние, делает человека более внимательным и собранным. Помогает быстрее восстанавливаться после силовых тренировок и приводит к улучшению силовых показателей.",
        priceFrom: 600,
        image: "yoga.jpg",
        prices: { value: 600, comfort: 650, intensive: 700 }
    },
    {
        id: 2,
        slug: "stretching",
        name: "Стретчинг",
        description: "Стретчинг (Stretching) – это комплекс упражнений, направленных на интенсивную растяжку связок, а также всех групп мышц, повышение их эластичности, чувствительности и тонуса.",
        priceFrom: 500,
        image: "stretching.jpg",
        prices: { value: 500, comfort: 550, intensive: 600 }
    },
    {
        id: 3,
        slug: "jumping",
        name: "Джампинг",
        description: "Джампинг (Jumping) — это система кардиотренировок на минибатутах, где под зажигательную музыку спокойные шаги с элементами танцевальных движений чередуются с интенсивными спринтами и высокими прыжками. За счёт таких интервалов пульс остаётся высоким на протяжении всего занятия, а человек не нуждается в отдыхе и тратит много калорий.",
        priceFrom: 650,
        image: "jumping.jpg",
        prices: { value: 650, comfort: 700, intensive: 750 }
    },
    {
        id: 4,
        slug: "pilates",
        name: "Пилатес",
        description: "Пилатес — система упражнений, направленных на детальную проработку мышц тела включая мелкие, не участвующие в обычных упражнениях, увеличение подвижности суставов, позвоночника и эластичности связок.",
        priceFrom: 560,
        image: "pilates.jpg",
        prices: { value: 560, comfort: 600, intensive: 660 }
    }
];

const tariffNames = {
    value: "Выгодный",
    comfort: "Комфортный",
    intensive: "Усиленный"
};

const database = {
    name: "GraciaFitnessDB",
    version: 1,
    connection: null,

    open: function () {
        return new Promise((resolve, reject) => {
            if (!("indexedDB" in window)) {
                reject(new Error("Браузер не поддерживает IndexedDB."));
                return;
            }

            const request = indexedDB.open(this.name, this.version);

            request.onupgradeneeded = function (event) {
                const db = event.target.result;

                if (!db.objectStoreNames.contains("services")) {
                    const servicesStore = db.createObjectStore("services", { keyPath: "id" });
                    initialServices.forEach(function (service) {
                        servicesStore.add(service);
                    });
                }

                if (!db.objectStoreNames.contains("bookings")) {
                    const bookingsStore = db.createObjectStore("bookings", {
                        keyPath: "id",
                        autoIncrement: true
                    });
                    bookingsStore.createIndex("createdAt", "createdAt", { unique: false });
                    bookingsStore.createIndex("phone", "phone", { unique: false });
                }
            };

            request.onsuccess = () => {
                this.connection = request.result;
                this.connection.onversionchange = () => {
                    this.connection.close();
                };
                resolve(this.connection);
            };

            request.onerror = () => reject(request.error);
        });
    },

    transaction: async function (storeName, mode, action) {
        const db = this.connection || await this.open();

        return new Promise((resolve, reject) => {
            const transaction = db.transaction(storeName, mode);
            const store = transaction.objectStore(storeName);
            const request = action(store);

            let result;

            if (request) {
                request.onsuccess = () => {
                    result = request.result;
                };
                request.onerror = () => reject(request.error);
            }

            transaction.oncomplete = () => resolve(result);
            transaction.onerror = () => reject(transaction.error);
            transaction.onabort = () => reject(transaction.error || new Error("Операция отменена."));
        });
    },

    getServices: function () {
        return this.transaction("services", "readonly", store => store.getAll());
    },

    addBooking: function (booking) {
        return this.transaction("bookings", "readwrite", store => store.add(booking));
    },

    getBookings: function () {
        return this.transaction("bookings", "readonly", store => store.getAll());
    },

    deleteBooking: function (id) {
        return this.transaction("bookings", "readwrite", store => store.delete(Number(id)));
    },

    clearBookings: function () {
        return this.transaction("bookings", "readwrite", store => store.clear());
    }
};

window.GraciaDB = database;
window.GraciaTariffNames = tariffNames;