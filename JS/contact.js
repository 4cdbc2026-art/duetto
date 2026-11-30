
document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("contact-form");
    const result = document.getElementById("contact-result");
    const preview = document.getElementById("contact-preview");
    const facebook = document.getElementById("contact-facebook");

    if (!form) return;

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const name = document
            .getElementById("contact-name")
            .value.trim();

        const topic = document
            .getElementById("contact-topic")
            .value;

        const message = document
            .getElementById("contact-message")
            .value.trim();

        if (!name || !topic || !message) {
            alert("Vui lòng điền đầy đủ thông tin.");
            return;
        }

        const content =
            "Xin chào DUETTO!\n\n" +
            "Họ tên: " + name + "\n" +
            "Chủ đề: " + topic + "\n" +
            "Nội dung: " + message;

        preview.value = content;
        preview.hidden = false;

        result.textContent =
            "Nội dung tư vấn đã được tạo. " +
            "Bạn hãy sao chép nội dung bên dưới " +
            "và gửi qua Facebook.";

        result.hidden = false;

        facebook.style.display = "inline-flex";

        preview.focus();
        preview.select();

    });

});
