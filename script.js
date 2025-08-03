// Fungsi untuk mengira jumlah keseluruhan komisen
function calculateTotalCommission() {
    const savedData = JSON.parse(localStorage.getItem('salesData')) || [];
    const total = savedData.reduce((sum, sale) => sum + parseFloat(sale.jumlahKomisen), 0);
    document.getElementById('totalKomisen').textContent = `RM ${total.toFixed(2)}`;
}

// Fungsi untuk memeriksa dan menyegarkan data berdasarkan bulan
function checkAndRefreshData() {
    const now = new Date();
    const currentMonth = now.getMonth(); // 0-11
    const currentYear = now.getFullYear();
    
    // Ambil tarikh terakhir penyegaran dari localStorage
    const lastRefresh = localStorage.getItem('lastRefresh');
    let shouldRefresh = false;

    if (!lastRefresh) {
        // Jika tiada rekod terakhir, simpan tarikh semasa
        localStorage.setItem('lastRefresh', JSON.stringify({ month: currentMonth, year: currentYear }));
    } else {
        const { month, year } = JSON.parse(lastRefresh);
        // Segarkan jika bulan atau tahun berbeza
        if (month !== currentMonth || year !== currentYear) {
            shouldRefresh = true;
            localStorage.setItem('lastRefresh', JSON.stringify({ month: currentMonth, year: currentYear }));
            localStorage.removeItem('salesData'); // Kosongkan data lama
            document.getElementById('tableBody').innerHTML = ''; // Kosongkan jadual
            document.getElementById('totalKomisen').textContent = 'RM 0.00'; // Set semula jumlah komisen
        }
    }
}

// Fungsi untuk memuat data dari localStorage
function loadSavedData() {
    const savedData = localStorage.getItem('salesData');
    const tableBody = document.getElementById('tableBody');
    
    if (savedData) {
        const sales = JSON.parse(savedData);
        sales.forEach(sale => {
            const newRow = document.createElement('tr');
            newRow.style.opacity = '0';
            newRow.style.transform = 'translateY(20px)';
            newRow.innerHTML = `
                <td>${new Date(sale.tarikh).toLocaleDateString('ms-MY')}</td>
                <td>${sale.modelKereta}</td>
                <td>${sale.modelBattery}</td>
                <td>${sale.lokasiMula}</td>
                <td>${sale.lokasiSampai}</td>
                <td>${sale.kaedahPembayaran}</td>
                <td>${parseFloat(sale.jumlahPembayaran).toFixed(2)}</td>
                <td>${parseFloat(sale.jumlahKomisen).toFixed(2)}</td>
            `;
            tableBody.appendChild(newRow);
            setTimeout(() => {
                newRow.style.transition = 'all 0.5s ease';
                newRow.style.opacity = '1';
                newRow.style.transform = 'translateY(0)';
            }, 100);
        });
    }
    calculateTotalCommission(); // Kira jumlah komisen selepas memuat data
}

// Semak penyegaran dan muat data semasa halaman dimuat
document.addEventListener('DOMContentLoaded', () => {
    checkAndRefreshData();
    loadSavedData();
});

// Fungsi tambah rekod
document.getElementById('salesForm').addEventListener('submit', function(e) {
    e.preventDefault();

    // Ambil nilai dari form
    const sale = {
        tarikh: document.getElementById('tarikh').value,
        modelKereta: document.getElementById('modelKereta').value,
        modelBattery: document.getElementById('modelBattery').value,
        lokasiMula: document.getElementById('lokasiMula').value,
        lokasiSampai: document.getElementById('lokasiSampai').value,
        kaedahPembayaran: document.getElementById('kaedahPembayaran').value,
        jumlahPembayaran: parseFloat(document.getElementById('jumlahPembayaran').value),
        jumlahKomisen: parseFloat(document.getElementById('jumlahKomisen').value)
    };

    // Simpan ke localStorage
    let sales = JSON.parse(localStorage.getItem('salesData')) || [];
    sales.push(sale);
    localStorage.setItem('salesData', JSON.stringify(sales));

    // Cipta baris jadual baru dengan animasi
    const tableBody = document.getElementById('tableBody');
    const newRow = document.createElement('tr');
    newRow.style.opacity = '0';
    newRow.style.transform = 'translateY(20px)';

    newRow.innerHTML = `
        <td>${new Date(sale.tarikh).toLocaleDateString('ms-MY')}</td>
        <td>${sale.modelKereta}</td>
        <td>${sale.modelBattery}</td>
        <td>${sale.lokasiMula}</td>
        <td>${sale.lokasiSampai}</td>
        <td>${sale.kaedahPembayaran}</td>
        <td>${sale.jumlahPembayaran.toFixed(2)}</td>
        <td>${sale.jumlahKomisen.toFixed(2)}</td>
    `;

    tableBody.appendChild(newRow);

    // Animasi baris baru
    setTimeout(() => {
        newRow.style.transition = 'all 0.5s ease';
        newRow.style.opacity = '1';
        newRow.style.transform = 'translateY(0)';
    }, 100);

    // Kira semula jumlah komisen
    calculateTotalCommission();

    // Kosongkan form
    this.reset();
});

// Fungsi eksport ke PDF
document.getElementById('exportPDF').addEventListener('click', function() {
    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        // Tajuk PDF
        doc.setFontSize(18);
        doc.text('Laporan Komisen Jualan', 14, 20);

        // Ambil data jadual
        const table = document.getElementById('salesTable');
        const rows = table.querySelectorAll('tr');
        const tableData = [];

        // Sediakan data untuk jadual PDF
        rows.forEach((row, index) => {
            const cells = row.querySelectorAll('th, td');
            const rowData = [];
            cells.forEach(cell => rowData.push(cell.textContent));
            tableData.push(rowData);
        });

        // Sekiranya tiada data
        if (tableData.length <= 1) {
            alert('Tiada rekod untuk dieksport. Sila tambah sekurang-kurangnya satu rekod.');
            return;
        }

        // Gunakan autoTable untuk menjana jadual dalam PDF
        doc.autoTable({
            head: [tableData[0]], // Baris tajuk
            body: tableData.slice(1), // Baris data
            startY: 30,
            theme: 'grid',
            styles: { fontSize: 10, cellPadding: 2 },
            headStyles: { fillColor: [16, 185, 129] },
            margin: { top: 30 }
        });

        // Tambah jumlah keseluruhan komisen dalam PDF
        const totalKomisen = document.getElementById('totalKomisen').textContent;
        doc.setFontSize(12);
        doc.text(`Jumlah Keseluruhan Komisen: ${totalKomisen}`, 14, doc.lastAutoTable.finalY + 10);

        // Simpan fail PDF
        doc.save('Laporan_Komisen_Jualan.pdf');
    } catch (error) {
        console.error('Ralat semasa mengeksport PDF:', error);
        alert('Ralat semasa mengeksport PDF. Sila pastikan sambungan internet aktif dan cuba lagi.');
    }
});