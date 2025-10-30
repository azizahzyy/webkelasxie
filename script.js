// Menunggu semua konten HTML dimuat sebelum menjalankan script
document.addEventListener("DOMContentLoaded", () => {

    // ======== 1. FUNGSI NAVIGASI (PINDAH HALAMAN) ========
    const navLinks = document.querySelectorAll(".nav-link");
    const contentSections = document.querySelectorAll(".content-section");

    navLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault(); // Mencegah link pindah halaman
            
            const targetId = link.getAttribute("data-target"); // Ambil id target (cth: "home")
            
            navLinks.forEach(nav => nav.classList.remove("active"));
            contentSections.forEach(section => section.classList.remove("active"));

            link.classList.add("active");

            // 3. Tambah 'active' ke section yang dituju
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.classList.add("active");
            }
        });
    });

    // ======== 2. FUNGSI ABSENSI (ANGGOTA) ========
    const studentCards = document.querySelectorAll(".student-card");

    // Fungsi untuk mendapatkan tanggal & waktu saat ini
    function getFormattedTimestamp() {
        const now = new Date();
        const tgl = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
        const jam = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        return `${tgl}, ${jam}`;
    }

    // Fungsi untuk update absensi
    function updateAttendance(studentId, type, amount) {
        const button = document.querySelector(`#${studentId} .att-btn[data-type="${type}"]`);
        if (!button) return;

        const countSpan = button.querySelector(".count");
        let currentCount = parseInt(countSpan.textContent) || 0;
        let newCount = currentCount + amount;

        if (newCount < 0) newCount = 0;

        // Update tampilan
        countSpan.textContent = newCount;
        
        // Update timestamp
        const timestampSpan = document.querySelector(`#${studentId} .timestamp`);
        const newTimestamp = getFormattedTimestamp();
        if (timestampSpan) {
            timestampSpan.textContent = newTimestamp;
        }

        // Simpan ke localStorage (penyimpanan di browser)
        localStorage.setItem(`${studentId}_${type}`, newCount);
        localStorage.setItem(`${studentId}_timestamp`, newTimestamp);
    }

    // Muat data absensi yang tersimpan saat halaman dibuka
    function loadSavedData() {
        studentCards.forEach(card => {
            const studentId = card.id;
            const buttons = card.querySelectorAll(".att-btn");
            
            buttons.forEach(button => {
                const type = button.dataset.type;
                // Ambil data dari localStorage
                const savedCount = localStorage.getItem(`${studentId}_${type}`);
                if (savedCount !== null) {
                    button.querySelector(".count").textContent = savedCount;
                }
            });

            // Ambil timestamp terakhir
            const savedTimestamp = localStorage.getItem(`${studentId}_timestamp`);
            const timestampSpan = card.querySelector(".timestamp");
            if (savedTimestamp && timestampSpan) {
                timestampSpan.textContent = savedTimestamp;
            }
        });
    }

    // Tambahkan event listener untuk setiap kartu siswa
    studentCards.forEach(card => {
        const studentId = card.id;

        // Event Klik Kiri (Menambah)
        card.querySelector(".attendance-controls").addEventListener("click", (e) => {

            const button = e.target.closest(".att-btn");
            if (button) {
                const type = button.dataset.type;
                updateAttendance(studentId, type, 1); // Tambah 1
            }
        });

        // Event Klik Kanan / Tahan Lama (Mengurangi)
        card.querySelector(".attendance-controls").addEventListener("contextmenu", (e) => {
            e.preventDefault(); // Mencegah menu klik kanan muncul
            const button = e.target.closest(".att-btn");
            if (button) {
                const type = button.dataset.type;
                updateAttendance(studentId, type, -1); // Kurang 1
            }
        });
    });

    // Panggil fungsi load data saat halaman pertama kali dibuka
    loadSavedData();


    // ======== 3. FUNGSI MODAL (PESAN ANONIM) ========
    const modal = document.getElementById("anon-modal");
    const openBtn = document.getElementById("show-anon-form");
    const closeBtn = document.querySelector(".close-modal");

    // Buka modal
    openBtn.addEventListener("click", () => {
        modal.style.display = "block";
    });

    // Tutup modal (klik tombol X)
    closeBtn.addEventListener("click", () => {
        modal.style.display = "none";
    });

    // Tutup modal (klik di luar area modal)
    window.addEventListener("click", (e) => {
        if (e.target == modal) {
            modal.style.display = "none";
        }
    });

    // Fungsi kirim form
    const anonForm = document.getElementById("anon-form");
    const feedbackDiv = document.getElementById("form-feedback");
    const lastMessageDiv = document.getElementById("last-message-display");

    anonForm.addEventListener("submit", (e) => {
        e.preventDefault(); // Mencegah form refresh halaman

        const name = document.getElementById("anon-name").value || "Anonim";
        const comment = document.getElementById("anon-comment").value;

        if (!comment) {
            // Tampilkan pesan error jika komentar kosong
            feedbackDiv.textContent = "Komentar tidak boleh kosong!";
            feedbackDiv.className = "error";
            feedbackDiv.style.display = "block";
            return;
        }

        // Tampilkan pesan sukses
        feedbackDiv.textContent = "Pesan berhasil terkirim!";
        feedbackDiv.className = "success";
        feedbackDiv.style.display = "block";

        // Tampilkan pesan yang baru dikirim di kolom "Pesan yang Telah Dikirim"
        lastMessageDiv.innerHTML = `
            <p><strong>${escapeHTML(name)}:</strong> ${escapeHTML(comment)}</p>
        `;
        
        // Simpan pesan terakhir ke localStorage (agar tidak hilang saat refresh)
        localStorage.setItem('lastAnonMessage', lastMessageDiv.innerHTML);

        // Reset form
        anonForm.reset();

        // Sembunyikan pesan sukses setelah 3 detik
        setTimeout(() => {
            feedbackDiv.style.display = "none";
        }, 3000);
    });
    
    // Muat pesan anonim terakhir yang tersimpan
    const savedLastMessage = localStorage.getItem('lastAnonMessage');
    if (savedLastMessage) {
        lastMessageDiv.innerHTML = savedLastMessage;
    }
    
    // Fungsi kecil untuk keamanan (mencegah HTML injection)
    function escapeHTML(str) {
        return str.replace(/[&<>"']/g, function(m) {
            return {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            }[m];
        });
    }

});