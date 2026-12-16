const initialServices = [
    {
        id: 1,
        slug: "yoga",
        name: "Йога",
        description: "Занятие включает силовые и растягивающие асаны, дыхательные упражнения и элементы медитации. Практика помогает укрепить мышцы, повысить гибкость и восстановиться после силовых тренировок.",
        priceFrom: 600,
        image: "yoga.jpg",
        prices: { value: 600, comfort: 650, intensive: 700 }
    },
    {
        id: 2,
        slug: "stretching",
        name: "Стретчинг",
        description: "Комплекс упражнений для растяжки связок и всех групп мышц. Занятия помогают повысить эластичность мышц, их чувствительность и тонус.",
        priceFrom: 500,
        image: "stretching.jpg",
        prices: { value: 500, comfort: 550, intensive: 600 }
    },
    {
        id: 3,
        slug: "jumping",
        name: "Джампинг",
        description: "Кардиотренировка на мини-батутах под музыку. Спокойные шаги и танцевальные движения чередуются с более интенсивными прыжками и ускорениями.",
        priceFrom: 650,
        image: "jumping.jpg",
        prices: { value: 650, comfort: 700, intensive: 750 }
    },
    {
        id: 4,
        slug: "pilates",
        name: "Пилатес",
        description: "Система упражнений для проработки мышц всего тела, развития подвижности суставов и позвоночника, а также эластичности связок.",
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