
"use strict";

/* =================================
   IMAGE UPLOAD SYSTEM
================================= */

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

// Храним созданные URL, чтобы освобождать память.
const uploadedImages = new Map();

document.querySelectorAll("[data-image-target]").forEach(input => {

    input.addEventListener("change", function () {

        const file = this.files && this.files[0];

        if (!file) return;

        // Проверяем тип файла.
        if (!file.type.startsWith("image/")) {
            alert("Пожалуйста, выбери изображение.");
            this.value = "";
            return;
        }

        // Проверяем размер файла.
        if (file.size > MAX_IMAGE_SIZE) {
            alert("Размер изображения не должен превышать 5 МБ.");
            this.value = "";
            return;
        }

        const targetId = this.dataset.imageTarget;
        const target = document.getElementById(targetId);

        if (!target) {
            console.error("Элемент изображения не найден:", targetId);
            return;
        }

        const imageUrl = URL.createObjectURL(file);

        // Освобождаем предыдущий URL.
        if (uploadedImages.has(targetId)) {
            URL.revokeObjectURL(uploadedImages.get(targetId));
        }

        uploadedImages.set(targetId, imageUrl);

        // Проверяем, что браузер может загрузить изображение.
        const preview = new Image();

        preview.onload = function () {
            target.src = imageUrl;
            target.alt = file.name;
        };

        preview.onerror = function () {
            URL.revokeObjectURL(imageUrl);
            uploadedImages.delete(targetId);
            alert("Не удалось открыть это изображение.");
            input.value = "";
        };

        preview.src = imageUrl;
    });

});


/* =================================
   MOBILE NAVIGATION
================================= */

const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");

menuToggle.addEventListener("click", () => {

    const isOpen = navigation.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.textContent = isOpen ? "✕" : "☰";

});

// Закрываем меню после перехода по ссылке.
navigation.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {
        navigation.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.textContent = "☰";
    });

});


/* =================================
   SCROLL REVEAL ANIMATION
================================= */

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {

    const revealObserver = new IntersectionObserver(
        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);
                }

            });

        },
        {
            threshold: 0.12
        }
    );

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

} else {

    // Резервный вариант для старых браузеров.
    revealElements.forEach(element => {
        element.classList.add("visible");
    });

}


/* =================================
   CLEANUP
================================= */

// Освобождаем временные изображения при закрытии страницы.
window.addEventListener("pagehide", () => {

    uploadedImages.forEach(url => {
        URL.revokeObjectURL(url);
    });

    uploadedImages.clear();

});
